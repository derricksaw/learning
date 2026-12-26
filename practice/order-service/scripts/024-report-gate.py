"""Check two local Order Lab report responses before widening a rollout."""

import argparse
from datetime import datetime
import json
from pathlib import Path


def differences(baseline, candidate):
    """Return a list of discrepancies between two validated product lists."""
    # TODO 024: identify every product-level contract difference, including order.
    raise NotImplementedError("024: implement differences before deciding whether to advance")


def report(path, version):
    payload = json.loads(path.read_text(encoding="utf-8-sig"))
    if payload.get("code"):
        raise ValueError("API returned an error")
    if (payload["version"], payload["source"], payload["cacheStatus"]) != (version, "live", "bypass"):
        raise ValueError("Unexpected version, source or cache status")
    created = datetime.fromisoformat(payload["generatedAt"].replace("Z", "+00:00"))
    if created.tzinfo is None:
        raise ValueError("Missing generation offset")
    rows = payload["items"]
    if not isinstance(rows, list) or len(rows) > 100:
        raise ValueError("Expected at most 100 rows")
    for row in rows:
        for key in ("productId", "orders", "units", "invoices", "billedMinor"):
            if type(row[key]) is not int or row[key] < 0:
                raise ValueError("Expected a non-negative integer")
        if row["productId"] == 0 or not isinstance(row["productName"], str):
            raise ValueError("Invalid product")
    return rows


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--baseline", type=Path, default=Path(__file__).with_name("024-v1.json"))
    parser.add_argument("--candidate", type=Path, default=Path(__file__).with_name("024-v2.json"))
    parser.add_argument("--inspect", action="store_true", help="validate inputs without comparing")
    parser.add_argument("--stable", action="store_true", help="attest both used unchanged source data")
    args = parser.parse_args()
    try:
        baseline = report(args.baseline, "v1")
        candidate = report(args.candidate, "v2")
    except (OSError, ValueError, TypeError, KeyError, AttributeError, OverflowError):
        parser.exit(2, "HOLD: need valid live V1 and V2 report responses. Check the API errors.\n")
    print(f"Live reports: {len(baseline)} V1 rows, {len(candidate)} V2 rows.")
    if args.inspect:
        return
    if not args.stable:
        parser.exit(2, "HOLD: confirm an unchanged data set before comparing.\n")
    if not baseline:
        parser.exit(2, "HOLD: need a non-empty baseline to exercise the comparison.\n")
    try:
        problems = differences(baseline, candidate)
    except NotImplementedError as exc:
        parser.exit(2, f"{exc}\n")
    if not isinstance(problems, list) or not all(isinstance(p, str) and p.strip() for p in problems):
        parser.error("Expected a list of readable differences.")
    if problems:
        for problem in problems:
            print(problem)
        parser.exit(1, "STOP: reports differ.\n")
    print("MATCH: captured rows agree. Review exposure, load and recovery separately.")


if __name__ == "__main__":
    main()
