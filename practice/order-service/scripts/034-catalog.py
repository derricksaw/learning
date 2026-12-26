"""Build a supplier search preview from a local Order Lab inventory capture."""
import argparse
from dataclasses import dataclass
import json
from pathlib import Path


@dataclass(frozen=True)
class Change:
    product: int
    version: int
    owner: str | None
    name: str


def project(changes: list[Change], supplier: str, query: str) -> list[int]:
    # TODO 034: Select the current authorised matches from the rebuild and live feed.
    raise NotImplementedError("034: implement project in scripts/034-catalog.py")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--inventory", type=Path, help="Local /workspace/inventory JSON")
    parser.add_argument("--supplier", default="PEN")
    parser.add_argument("--search", default="paper")
    parser.add_argument("--decide", action="store_true")
    args = parser.parse_args()
    if args.inventory:
        with args.inventory.open(encoding="utf-8") as source:
            rows = json.load(source)
        # This is an initial snapshot in a proposed directory. Inventory versions track stock.
        changes = [Change(row["productId"], 1, row["supplierCode"], row["name"]) for row in rows]
    else:
        changes = [
            Change(11, 1, "PEN", "Paper clips"),
            Change(12, 2, "PEN", "Paper A4"),
            Change(22, 4, "INK", "Paper"),
            Change(11, 3, "INK", "Paper clips"),
            Change(11, 2, "PEN", "Paper box"),
            Change(22, 5, None, ""),
            Change(12, 2, "PEN", "Paper A4"),
            Change(22, 4, "INK", "Paper"),
            Change(20, 1, "PEN", "Paper"),
            Change(10, 1, "PEN", "Writing paper"),
            Change(14, 1, "PEN", "Paper envelopes"),
        ]
    print("Internal replay, arrival order. None denotes a removal.")
    for change in changes:
        print(change)
    if args.decide:
        try:
            print("Supplier view", project(changes, args.supplier, args.search))
        except NotImplementedError as error:
            parser.exit(1, str(error) + "\n")


if __name__ == "__main__":
    main()
