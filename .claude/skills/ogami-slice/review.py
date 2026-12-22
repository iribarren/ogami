#!/usr/bin/env python3
"""Run the gentle-ai native review for one Ogami slice with as few turns as possible.

Every command it runs is the exact provider-issued command from the previous step's JSON;
it never builds a lifecycle command itself.

  review.py start  [--repo DIR] [--base-ref REF]   STATUS preflight, then START; prints the
                                                   consent envelope (relay it to the user)
  review.py grant  [--repo DIR]                    runs the granted invocation, the bound STATUS,
                                                   every capture (concurrently), then acknowledges
                                                   an approved review and prints the findings
  review.py decline [--repo DIR]                   runs the declined invocation

State lives in ~/.cache/ogami-review/state.json.
"""

import argparse
import json
import pathlib
import subprocess
import sys

STATE = pathlib.Path.home() / ".cache" / "ogami-review" / "state.json"
# The repository this skill lives in: <repo>/.claude/skills/ogami-slice/review.py
REPO_ROOT = str(pathlib.Path(__file__).resolve().parents[3])
CONTRACT = "gentle-ai.review-integration/v2"


def run(command: str, repo: str) -> dict:
    proc = subprocess.run(["bash", "-c", command], cwd=repo, capture_output=True, text=True)
    text = proc.stdout.strip() or proc.stderr.strip()
    try:
        return json.JSONDecoder().raw_decode(text)[0]
    except (json.JSONDecodeError, ValueError):
        sys.exit(f"Unparsable output (exit {proc.returncode}):\n{text[:2000]}")


def stop(document: dict, why: str) -> None:
    print(f"STOP: {why}")
    for key in ("schema", "code", "message", "cause", "action", "state"):
        if document.get(key):
            print(f"  {key}: {document[key]}")
    transition = document.get("next_transition") or {}
    if transition:
        print(f"  next_transition: {transition.get('kind')} {transition.get('reason_code')}")
    sys.exit(1)


def execute_command(document: dict) -> str | None:
    transition = document.get("next_transition") or {}
    if transition.get("kind") != "execute":
        return None
    return (transition.get("execute") or {}).get("command")


def start(args: argparse.Namespace) -> None:
    status = run(
        f"gentle-ai review status --cwd={args.repo} --contract={CONTRACT} --agent=claude-code "
        f"--next-transition=true --base-ref={args.base_ref} --committed-only=true",
        args.repo,
    )
    command = execute_command(status)
    if not command or "review start" not in command:
        stop(status, "STATUS did not offer a START")
    envelope = run(command, args.repo)
    STATE.parent.mkdir(parents=True, exist_ok=True)
    STATE.write_text(json.dumps({"repo": args.repo, "envelope": envelope}))
    if envelope.get("action") != "consent_required":
        stop(envelope, "START did not return a consent envelope")
    print(f"risk: {envelope.get('risk_level')} · {envelope.get('changed_files')} files · "
          f"{envelope.get('changed_lines')} lines")
    for key in ("headline", "reason", "value"):
        print(f"{key}: {envelope.get(key)}")
    for evidence in envelope.get("risk_evidence", []):
        print(f"evidence: {evidence}")
    for choice in envelope.get("choices", []):
        print(f"choice [{choice['answer']}]: {choice['label']} — {choice['effect']}")
    print(f"off path: {(envelope.get('off_path') or {}).get('note')}")


def invocation(answer: str) -> tuple[str, str]:
    saved = json.loads(STATE.read_text())
    for choice in saved["envelope"].get("choices", []):
        if choice["answer"] == answer:
            return saved["repo"], choice["invocation"]
    sys.exit(f"No '{answer}' choice in the saved envelope; run start first.")


def grant(args: argparse.Namespace) -> None:
    repo, command = invocation("granted")
    started = run(command, args.repo or repo)
    status_command = execute_command(started)
    if not status_command:
        stop(started, "granted START gave no STATUS to run")
    status = run(status_command, args.repo or repo)
    transition = status.get("next_transition") or {}
    if transition.get("kind") != "collect":
        stop(status, "bound STATUS did not ask for reviewer results")
    captures = []
    for item in (transition.get("collect") or {}).get("inputs", []):
        if item.get("capture_operation") != "review.capture-result":
            stop(status, f"unexpected input {item.get('capture_operation')}")
        tokens = " ".join(argument["token"] for argument in item["arguments"])
        captures.append(subprocess.Popen(
            ["bash", "-c", f"gentle-ai review capture-result {tokens}"],
            cwd=args.repo or repo, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True,
        ))
    results = []
    for process in captures:
        out, err = process.communicate()
        try:
            results.append(json.JSONDecoder().raw_decode((out.strip() or err.strip()))[0])
        except (json.JSONDecodeError, ValueError):
            sys.exit(f"Unparsable capture output:\n{(out or err)[:2000]}")
    if not results:
        stop(status, "no capture ran")
    # The final admitted capture owns closure; completion order is not authority.
    closing = [r for r in results if r.get("acknowledgement") or r.get("status_continuation")]
    if len(closing) != 1:
        for result in results:
            print(f"capture: {result.get('schema')} {result.get('state')} {result.get('code')}")
        stop(results[-1], "no single closing capture; re-run the bound STATUS and follow it")
    closure = closing[0]
    print(f"review: {closure.get('state')}")
    for result in closure.get("reviewer_results", []):
        for finding in result.get("findings", []):
            print(f"- {finding['severity']} {finding['id']} {finding['location']}\n  {finding['claim']}")
    if closure.get("status_continuation"):
        print("STOP: correction or continuation required:")
        print(json.dumps(closure["status_continuation"], indent=1)[:3000])
        sys.exit(1)
    acknowledgement = (closure.get("acknowledgement") or {}).get("command")
    if closure.get("state") != "approved" or not acknowledgement:
        stop(closure, "review not approved")
    acknowledged = run(acknowledgement, args.repo or repo)
    print(f"acknowledged: {acknowledged.get('schema')} {acknowledged.get('action')} "
          f"{acknowledged.get('lineage_id', '')}")


def decline(args: argparse.Namespace) -> None:
    repo, command = invocation("declined")
    declined = run(command, args.repo or repo)
    print(f"declined: {declined.get('action')} {declined.get('consent')}")


def main() -> None:
    parser = argparse.ArgumentParser()
    sub = parser.add_subparsers(dest="step", required=True)
    for name in ("start", "grant", "decline"):
        step = sub.add_parser(name)
        step.add_argument("--repo", default=REPO_ROOT if name == "start" else None)
        if name == "start":
            step.add_argument("--base-ref", default="main")
    args = parser.parse_args()
    {"start": start, "grant": grant, "decline": decline}[args.step](args)


if __name__ == "__main__":
    main()
