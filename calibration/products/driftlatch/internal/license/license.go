// Package license checks Team license keys. Keys are verified offline
// against the public key below; Driftlatch never calls home.
//
// The check is in open source code and can be removed. We rely on teams who
// use the Team features paying for them, and keep the price low enough that
// this is not worth anyone's time. See docs/plans-and-support.md.
package license

import (
	"crypto/ed25519"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"time"
)

// publicKey verifies keys issued since 1.4.0. The private key is kept
// offline and is not in this repository.
var publicKey = ed25519.PublicKey(mustHex("3f9a1c7e5b2d48a0e6c91f07b4d2a85e1c6f03b9d7e24a58c0b1f6e39a72d4c8"))

// GraceDays is how long the Team features keep working after a key expires,
// with a warning, so a late renewal does not break anyone's CI.
const GraceDays = 14

const EnvVar = "DRIFTLATCH_LICENSE_KEY"

var ErrMissing = errors.New("no license key: set " + EnvVar + " or run 'driftlatch license install <key>'")

type Key struct {
	Org     string `json:"org"`
	Plan    string `json:"plan"`  // "team", "team-200", "trial" or "oss"
	Repos   int    `json:"repos"` // the agreed limit; not counted or enforced
	Issued  string `json:"issued"`
	Expires string `json:"expires"` // last valid day, YYYY-MM-DD, UTC
}

// Parse verifies a key of the form DL1.<payload>.<signature>.
func Parse(s string) (*Key, error) {
	parts := strings.Split(strings.TrimSpace(s), ".")
	if len(parts) != 3 || parts[0] != "DL1" {
		return nil, errors.New("license key: not a Driftlatch key (it should start with DL1.)")
	}
	payload, err := base64.RawURLEncoding.DecodeString(parts[1])
	if err != nil {
		return nil, fmt.Errorf("license key: %w", err)
	}
	sig, err := base64.RawURLEncoding.DecodeString(parts[2])
	if err != nil {
		return nil, fmt.Errorf("license key: %w", err)
	}
	if !ed25519.Verify(publicKey, []byte(parts[0]+"."+parts[1]), sig) {
		return nil, errors.New("license key: signature does not match; check that it was copied in full")
	}
	var k Key
	if err := json.Unmarshal(payload, &k); err != nil {
		return nil, fmt.Errorf("license key: %w", err)
	}
	return &k, nil
}

// Status says whether the key allows Team features today, and what to tell
// the user if anything.
func (k *Key) Status(now time.Time) (ok bool, msg string) {
	exp, err := time.Parse("2006-01-02", k.Expires)
	if err != nil {
		return false, "license key has no valid expiry date; please write to support@driftlatch.dev"
	}
	end := exp.Add(24 * time.Hour) // valid through the whole last day
	switch {
	case now.Before(end):
		if days := int(end.Sub(now).Hours() / 24); days <= 30 {
			return true, fmt.Sprintf("license for %s expires in %d days (%s)", k.Org, days, k.Expires)
		}
		return true, ""
	case now.Before(end.Add(GraceDays * 24 * time.Hour)):
		return true, fmt.Sprintf("license for %s expired on %s; Team features stop %d days after that", k.Org, k.Expires, GraceDays)
	}
	return false, fmt.Sprintf("license for %s expired on %s", k.Org, k.Expires)
}

// Find returns the key string and where it came from: the environment first,
// then the file written by 'driftlatch license install'.
func Find() (key, from string, err error) {
	if v := os.Getenv(EnvVar); v != "" {
		return v, EnvVar, nil
	}
	path, err := Path()
	if err != nil {
		return "", "", err
	}
	b, err := os.ReadFile(path)
	if errors.Is(err, os.ErrNotExist) {
		return "", "", ErrMissing
	}
	if err != nil {
		return "", "", err
	}
	return strings.TrimSpace(string(b)), path, nil
}

func Path() (string, error) {
	dir, err := os.UserConfigDir()
	if err != nil {
		return "", err
	}
	return filepath.Join(dir, "driftlatch", "license"), nil
}

// Install verifies key and writes it where Find looks.
func Install(key string) (string, error) {
	if _, err := Parse(key); err != nil {
		return "", err
	}
	path, err := Path()
	if err != nil {
		return "", err
	}
	if err := os.MkdirAll(filepath.Dir(path), 0o700); err != nil {
		return "", err
	}
	return path, os.WriteFile(path, []byte(strings.TrimSpace(key)+"\n"), 0o600)
}

func mustHex(s string) []byte {
	b, err := hex.DecodeString(s)
	if err != nil || len(b) != ed25519.PublicKeySize {
		panic("license: bad public key")
	}
	return b
}
