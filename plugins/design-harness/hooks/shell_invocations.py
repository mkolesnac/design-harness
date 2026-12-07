"""shell_invocations.py -- which programs a Bash tool command actually RUNS.

Used by the record-image-generation hook (record-image-generation.mjs) to read which
`generate-image` calls a command made, and with which `--out` and `--ref` arguments.
A copy of the parser of the project this plugin was extracted from, cut down to the
part this hook uses (`invocations`); the parsing itself is unchanged.

WHY THIS EXISTS. Matching the TEXT of a command anywhere in it is wrong: a script, a
commit message, a grep pattern or a comment that names a command the same way is read
as running it. So a command counts only where it sits in COMMAND POSITION: the head of a
shell segment (after env assignments and wrappers like `timeout`/`nohup`, and through
package runners like `npx`), with segments split quote-aware and heredoc bodies removed.
A shell that is handed a script (`bash -c '...'`, `bash <<EOF ... EOF`, `eval ...`) is
followed into it, so wrapping a command does not hide it.

Library: invocations(command) -> [{"program", "args", "text"}].
CLI: reads the command on stdin, prints {"invocations": [...]} as JSON.
"""

import json
import os
import re
import shlex
import sys

SHELLS = {"bash", "sh", "zsh"}
# Prefixes that run the NEXT word as the command. `env` also takes assignments.
WRAPPERS = {"time", "nohup", "command", "exec", "sudo", "env", "builtin"}
# Reserved words that open a compound command's body or condition: the command is the
# word after them (`for f in *; do some-cli generate "$f"; done`,
# `if npx some-cli push; then …`). Before this, `do` itself was read as the program,
# so a command inside a loop or a branch (an image generation among them) went unseen.
COMMAND_KEYWORDS = {"do", "then", "else", "elif", "if", "while", "until", "!", "{"}
# Segments that only open or close a compound command and run nothing themselves:
# `for f in a b`, `select x in …`, `case $x in`, `done`, `fi`, `esac`, `}`.
NON_COMMAND_HEADS = {"for", "select", "case", "done", "fi", "esac", "}", "in"}
HEREDOC_RE = re.compile(r"<<(-?)\s*(['\"]?)([A-Za-z_][\w-]*)\2")
ASSIGNMENT_RE = re.compile(r"[A-Za-z_][A-Za-z0-9_]*=.*")


def strip_heredocs(command):
    """(command without heredoc bodies, bodies in order of their `<<` markers).

    A marker whose delimiter never arrives is left untouched: consuming the rest of the
    command would hide a real invocation after a stray `<<` inside a string.
    """
    lines = command.split("\n")
    out, bodies = [], []
    i = 0
    while i < len(lines):
        line = lines[i]
        out.append(line)
        i += 1
        # `<<<` is a here-string, not a heredoc.
        for m in HEREDOC_RE.finditer(line.replace("<<<", "\0\0\0")):
            dash, delim = m.group(1), m.group(3)
            j = i
            while j < len(lines):
                cand = lines[j].lstrip("\t") if dash else lines[j]
                if cand.strip() == delim:
                    break
                j += 1
            if j >= len(lines):
                continue  # unterminated: not a heredoc we can trust
            bodies.append("\n".join(lines[i:j]))
            i = j + 1
    return "\n".join(out), bodies


def split_segments(text):
    """Split on ; && || | & newline ( ) -- outside quotes. Raw segment strings."""
    segs, cur = [], []
    i, q = 0, None
    n = len(text)
    while i < n:
        c = text[i]
        if q:
            cur.append(c)
            if c == "\\" and q == '"' and i + 1 < n:
                cur.append(text[i + 1])
                i += 2
                continue
            if c == q:
                q = None
            i += 1
            continue
        if c == "\\" and i + 1 < n:
            cur.append(c)
            cur.append(text[i + 1])
            i += 2
            continue
        if c in "'\"":
            q = c
            cur.append(c)
            i += 1
            continue
        if c in ";\n|&()":
            # `2>&1`, `>&2`, `&>file` are redirections, not separators.
            if c == "&" and ((cur and cur[-1] in "<>") or text[i + 1:i + 2] == ">"):
                cur.append(c)
                i += 1
                continue
            segs.append("".join(cur))
            cur = []
            i += 1
            continue
        cur.append(c)
        i += 1
    segs.append("".join(cur))
    return [s.strip() for s in segs if s.strip()]


def _tokens(segment):
    try:
        return shlex.split(segment, comments=True)
    except ValueError:
        return segment.split()  # unbalanced quote: best effort


def resolve_program(tokens):
    """(program, args) after assignments, wrappers and package runners; (None, []) if none."""
    i = 0
    while i < len(tokens):
        t = tokens[i]
        if t in COMMAND_KEYWORDS:
            i += 1
        elif ASSIGNMENT_RE.fullmatch(t):
            i += 1
        elif t in WRAPPERS:
            i += 1
            while i < len(tokens) and tokens[i].startswith("-"):
                i += 1  # env -i, command -p, sudo -E ...
        elif t == "timeout":
            i += 1
            while i < len(tokens) and tokens[i].startswith("-"):
                i += 1
            i += 1  # the duration
        else:
            break
    tokens = tokens[i:]
    if not tokens or tokens[0] in NON_COMMAND_HEADS:
        return None, []
    prog, rest = os.path.basename(tokens[0]), tokens[1:]

    def take_next(rest, value_flags=()):
        j = 0
        while j < len(rest) and rest[j].startswith("-"):
            j += 2 if rest[j] in value_flags else 1
        if j < len(rest):
            return os.path.basename(rest[j]), rest[j + 1:]
        return None, []

    if prog in ("npx", "bunx"):
        prog, rest = take_next(rest, ("-p", "--package"))
    elif prog == "pnpm" and rest[:1] in (["dlx"], ["exec"]):
        prog, rest = take_next(rest[1:])
    elif prog == "npm" and rest[:1] == ["exec"]:
        rest = rest[1:]
        if rest[:1] == ["--"]:
            rest = rest[1:]
        prog, rest = take_next(rest)
    elif prog == "yarn":
        prog, rest = take_next(rest[1:] if rest[:1] == ["dlx"] else rest)
    if prog is None:
        return None, []
    # `some-cli@latest`, `some-cli@2.40.0`
    return prog.split("@", 1)[0] if not prog.startswith("@") else prog, rest


def invocations(command, _depth=0):
    """Every command-position invocation in `command`, following scripts handed to a shell."""
    if _depth > 3:
        return []
    stripped, bodies = strip_heredocs(command)
    body_iter = iter(bodies)
    found = []
    for seg in split_segments(stripped):
        own_bodies = [next(body_iter, "") for _ in HEREDOC_RE.finditer(seg.replace("<<<", "\0\0\0"))]
        prog, args = resolve_program(_tokens(seg))
        if prog is None:
            continue
        if prog in SHELLS:
            script = None
            for k, a in enumerate(args):
                if re.fullmatch(r"-[A-Za-z]*c[A-Za-z]*", a) and k + 1 < len(args):
                    script = args[k + 1]
                    break
            if script is not None:
                found.extend(invocations(script, _depth + 1))
            else:
                for body in own_bodies:
                    found.extend(invocations(body, _depth + 1))
            continue
        if prog == "eval":
            found.extend(invocations(" ".join(args), _depth + 1))
            continue
        found.append({"program": prog, "args": args, "text": " ".join(seg.split())})
    return found


def main():
    command = sys.stdin.read()
    json.dump({"invocations": invocations(command)}, sys.stdout)


if __name__ == "__main__":
    main()
