"""Inspect local Order Lab history requests in an HTTP Archive (HAR). No network I/O."""

import argparse
from collections import Counter
from dataclasses import dataclass
import json
from math import isfinite
from pathlib import Path
from urllib.parse import parse_qs, urlsplit


@dataclass(frozen=True)
class Attempt:
    instance: str
    status: int
    elapsed_ms: float


def classify(attempt):
    """Return 'good', 'bad' or 'unknown' under the history service objective."""
    # TODO 021: classify one eligible browser attempt, including incomplete timing.
    raise NotImplementedError("021: implement classify before reporting an indicator")


def history_attempts(archive):
    entries = archive["log"]["entries"]
    if not isinstance(entries, list):
        raise ValueError
    for entry in entries:
        request = entry["request"]
        if request["method"] != "GET":
            continue
        url = urlsplit(request["url"])
        if url.hostname not in {"localhost", "127.0.0.1", "::1"} or url.port != 5173:
            continue
        if url.path not in {"/api/a/workspace/order-history", "/api/b/workspace/order-history"}:
            continue
        query = parse_qs(url.query, keep_blank_values=True)
        if query.get("version", ["v1"]) != ["v1"] or query.get("mode", ["offset"]) != ["offset"]:
            continue
        status, elapsed = entry["response"]["status"], entry["time"]
        if type(status) is not int or not (status == 0 or 100 <= status <= 599):
            raise ValueError
        if type(elapsed) not in (int, float) or not isfinite(elapsed):
            raise ValueError
        yield Attempt(url.path.split("/")[2].upper(), status, elapsed)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("har", nargs="?", type=Path,
                        default=Path(__file__).with_name("021-history-sample.json"))
    parser.add_argument("--inspect", action="store_true", help="show eligible requests only")
    args = parser.parse_args()
    try:
        attempts = list(history_attempts(json.loads(args.har.read_text(encoding="utf-8-sig"))))
    except (OSError, ValueError, TypeError, KeyError, AttributeError, OverflowError):
        parser.error("Cannot read this HAR. Check log.entries, requests, responses and times.")
    if not attempts:
        parser.error("No local Order Lab V1 offset history requests in this capture.")
    for index, attempt in enumerate(attempts, 1):
        print(f"{index:3}  {attempt.instance}  status {attempt.status:3}  {attempt.elapsed_ms:g} ms")
    if args.inspect:
        return
    try:
        counts = Counter(classify(attempt) for attempt in attempts)
    except NotImplementedError as exc:
        parser.exit(2, f"{exc}\n")
    if set(counts) - {"good", "bad", "unknown"}:
        parser.error("Expected good, bad or unknown for every attempt.")
    good, bad, unknown = (counts[key] for key in ("good", "bad", "unknown"))
    total = len(attempts)
    print(f"{good} good, {bad} bad, {unknown} unknown of {total}")
    print(f"Possible good fraction: {good/total:.2%} to {(good+unknown)/total:.2%}")


if __name__ == "__main__":
    main()
