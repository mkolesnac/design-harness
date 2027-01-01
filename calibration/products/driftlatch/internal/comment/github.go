// Package comment posts check results to a GitHub pull request as a single
// comment, and edits that same comment on later runs instead of adding new
// ones. It is a Team feature. GitHub.com and GitHub Enterprise Server only.
package comment

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"os"
	"strings"
	"time"

	"github.com/driftlatch/driftlatch/internal/analyze"
	"github.com/driftlatch/driftlatch/internal/fix"
	"github.com/driftlatch/driftlatch/internal/report"
	"github.com/driftlatch/driftlatch/internal/rules"
)

// marker identifies our comment. Changing it would make every open pull
// request get a second comment, so don't.
const marker = "<!-- driftlatch -->"

// GitHub caps a comment at 65,536 characters; leave room for the footer.
const maxBody = 60000

type GitHub struct {
	API    string // https://api.github.com, or $GITHUB_API_URL on Enterprise Server
	Token  string
	Repo   string // owner/name
	PR     int
	Client *http.Client
}

// FromEnv reads the variables GitHub Actions sets. pr overrides the pull
// request number from the event payload.
func FromEnv(pr int) (*GitHub, error) {
	g := &GitHub{
		API:    os.Getenv("GITHUB_API_URL"),
		Token:  os.Getenv("GITHUB_TOKEN"),
		Repo:   os.Getenv("GITHUB_REPOSITORY"),
		PR:     pr,
		Client: &http.Client{Timeout: 20 * time.Second},
	}
	if g.API == "" {
		g.API = "https://api.github.com"
	}
	if g.PR == 0 {
		if path := os.Getenv("GITHUB_EVENT_PATH"); path != "" {
			var ev struct {
				PullRequest struct {
					Number int `json:"number"`
				} `json:"pull_request"`
			}
			if b, err := os.ReadFile(path); err == nil && json.Unmarshal(b, &ev) == nil {
				g.PR = ev.PullRequest.Number
			}
		}
	}
	switch {
	case g.Token == "":
		return nil, errors.New("GITHUB_TOKEN is not set; the token needs pull-requests: write")
	case g.Repo == "":
		return nil, errors.New("GITHUB_REPOSITORY is not set")
	case g.PR == 0:
		return nil, errors.New("no pull request number: run on pull_request events or pass --pr")
	}
	return g, nil
}

// Body renders the comment: a summary, then each file with its findings and
// the rewritten SQL.
func Body(res *analyze.Result) string {
	var b strings.Builder
	b.WriteString(marker + "\n")
	s := report.Summarize(res)
	if s.Errors+s.Warnings == 0 && len(res.ParseErrors()) == 0 {
		fmt.Fprintf(&b, "Driftlatch checked %d migration files and found nothing that would block a busy table.\n", s.Files)
		return b.String()
	}
	fmt.Fprintf(&b, "Driftlatch found %d errors and %d warnings in %d migration files.\n\n", s.Errors, s.Warnings, s.Files)
	for _, pe := range res.ParseErrors() {
		fmt.Fprintf(&b, "- `%s:%d` could not be parsed: %s\n", pe.File, pe.Line, pe.Message)
	}
	for _, fr := range res.Files {
		var found []rules.Finding
		for _, st := range fr.Statements {
			for _, fd := range st.Findings {
				if fd.Suppressed == "" {
					found = append(found, fd)
				}
			}
		}
		if len(found) == 0 {
			continue
		}
		fmt.Fprintf(&b, "\n**%s**\n\n", fr.File.Path)
		for _, fd := range found {
			fmt.Fprintf(&b, "- line %d, %s (%s): %s\n", fd.Line, fd.Rule, fd.Severity, fd.Message)
		}
		fixed := fix.File(fr)
		if fixed.Changed {
			fmt.Fprintf(&b, "\nSuggested rewrite:\n\n```sql\n%s\n```\n", strings.TrimRight(fixed.Fixed, "\n"))
		}
		for _, n := range fixed.Notes {
			fmt.Fprintf(&b, "\n> %s\n", strings.ReplaceAll(n, "\n", "\n> "))
		}
	}
	body := b.String()
	if len(body) > maxBody {
		body = body[:maxBody] + "\n\n(Cut short. Run `driftlatch check` locally for the full report.)\n"
	}
	return body
}

// Upsert edits our earlier comment on the pull request, or creates one.
func (g *GitHub) Upsert(ctx context.Context, body string) error {
	id, err := g.existing(ctx)
	if err != nil {
		return err
	}
	payload := map[string]string{"body": body}
	if id == 0 {
		return g.do(ctx, http.MethodPost, fmt.Sprintf("/repos/%s/issues/%d/comments", g.Repo, g.PR), payload, nil)
	}
	return g.do(ctx, http.MethodPatch, fmt.Sprintf("/repos/%s/issues/comments/%d", g.Repo, id), payload, nil)
}

// existing looks for our marker in the first 100 comments. On longer
// threads we may post a second comment; nobody has asked for more yet.
func (g *GitHub) existing(ctx context.Context) (int64, error) {
	var comments []struct {
		ID   int64  `json:"id"`
		Body string `json:"body"`
	}
	path := fmt.Sprintf("/repos/%s/issues/%d/comments?per_page=100", g.Repo, g.PR)
	if err := g.do(ctx, http.MethodGet, path, nil, &comments); err != nil {
		return 0, err
	}
	for _, c := range comments {
		if strings.HasPrefix(c.Body, marker) {
			return c.ID, nil
		}
	}
	return 0, nil
}

func (g *GitHub) do(ctx context.Context, method, path string, in, out any) error {
	var body io.Reader
	if in != nil {
		b, err := json.Marshal(in)
		if err != nil {
			return err
		}
		body = bytes.NewReader(b)
	}
	req, err := http.NewRequestWithContext(ctx, method, strings.TrimRight(g.API, "/")+path, body)
	if err != nil {
		return err
	}
	req.Header.Set("Authorization", "Bearer "+g.Token)
	req.Header.Set("Accept", "application/vnd.github+json")
	req.Header.Set("X-GitHub-Api-Version", "2022-11-28")
	req.Header.Set("User-Agent", "driftlatch")
	resp, err := g.Client.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()
	if resp.StatusCode >= 300 {
		msg, _ := io.ReadAll(io.LimitReader(resp.Body, 2048))
		hint := ""
		if resp.StatusCode == http.StatusForbidden || resp.StatusCode == http.StatusNotFound {
			hint = " (the workflow needs 'permissions: pull-requests: write'; pull requests from forks get a read-only token)"
		}
		return fmt.Errorf("github %s %s: %s: %s%s", method, path, resp.Status, strings.TrimSpace(string(msg)), hint)
	}
	if out != nil {
		return json.NewDecoder(resp.Body).Decode(out)
	}
	return nil
}
