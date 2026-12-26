"""Offline rehearsal of publishing a captured Order Lab report. No external calls."""
import argparse
from dataclasses import dataclass
import json
from pathlib import Path


@dataclass(frozen=True)
class Receipt:
    snapshot: str
    stored_snapshot: str | None
    recorded: bool
    preference: str
    delivery: str
    attempts: int


def next_action(receipt: Receipt) -> str:
    # TODO 033: Choose one safe next action for this private export and its notification.
    raise NotImplementedError("033: implement next_action in scripts/033-report-delivery.py")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--report", type=Path, help="Saved /workspace/order-report-view JSON")
    parser.add_argument("--decide", action="store_true", help="Call the learner policy")
    args = parser.parse_args()
    sample = Path(__file__).with_name("033-report-receipts.json")
    with sample.open(encoding="utf-8") as source:
        data = json.load(source)
    report = data["report"]
    if args.report:
        with args.report.open(encoding="utf-8") as source:
            report = json.load(source)
    if not isinstance(report, dict) or report.get("source") != "live" or report.get("version") != "v1":
        parser.error("Choose the live V1 report view.")
    if not report.get("generatedAt") or not isinstance(report.get("items"), list):
        parser.error("Expected a report with generatedAt and items.")
    # One captured response is the immutable input to this rehearsal. No customer data printed.
    print("Frozen report", report["generatedAt"], "rows", len(report["items"]))
    for name, fields in data["cases"].items():
        receipt = Receipt(**fields)
        print(name, receipt)
        if args.decide:
            try:
                print(" ->", next_action(receipt))
            except NotImplementedError as error:
                parser.exit(1, str(error) + "\n")


if __name__ == "__main__":
    main()
