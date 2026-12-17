"""Export all drawing options in source order for agent review."""
import argparse
import json
from pathlib import Path

DATA = Path(__file__).resolve().parents[1] / "library" / "data"


def load(name):
    return json.loads((DATA / f"{name}.json").read_text(encoding="utf-8"))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    # Accept old invocations without letting any argument narrow the export.
    parser.add_argument("query", nargs="?", help="Ignored for compatibility")
    parser.add_argument("--category", help="Ignored for compatibility")
    parser.add_argument("--limit", help="Ignored for compatibility")
    parser.parse_args()

    papers = {
        record["id"]: record
        for name in ("ours", "peer", "legacy")
        for record in load(name)
    }

    def reference(identifier):
        paper = papers[identifier]
        keys = ("id", "title", "venue", "page", "figure", "image", "doi", "pdf")
        source = {key: paper[key] for key in keys if paper.get(key) is not None}
        if "image" in source:
            source["image"] = f"library/{source['image']}"
        return source

    options = []
    for card in load("components"):
        options.append({
            **card,
            "source_ids": card["sources"],
            "sources": [reference(key) for key in card["sources"]],
        })
    for card in load("deep"):
        options.append({**card, "sources": [reference(card["paper"])]})
    print(json.dumps({"options": options}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
