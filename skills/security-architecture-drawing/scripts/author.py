"""Build a self-contained, offline author copy from a paper-figure-v1 scene."""
import argparse, json, html
from pathlib import Path

def build(source, target):
    scene = json.loads(Path(source).read_text(encoding="utf-8-sig"))
    if scene.get("format") != "paper-figure-v1":
        raise ValueError("Expected paper-figure-v1")
    ids = {g["id"] for g in scene["groups"]}
    if not ids or len(ids) != len(scene["groups"]):
        raise ValueError("Missing or duplicate group id")
    for edge in scene["edges"]:
        if {edge["from"], edge["to"]} - ids or len(edge["points"]) < 2:
            raise ValueError(edge)
    code = (Path(__file__).resolve().parents[1] / "library/author.js").read_text(encoding="utf-8")
    data = json.dumps(scene, ensure_ascii=False, allow_nan=False).replace("<", "\\u003c")
    page = ('<!doctype html><html lang="zh-CN"><meta charset="utf-8">'
            '<meta name="viewport" content="width=device-width,initial-scale=1">'
            f'<title>{html.escape(scene["title"])}</title><body style="margin:0">'
            f'<script type="application/json" id="paper-project">{data}</script>'
            f'<script>{code}</script></body></html>')
    Path(target).write_text(page, encoding="utf-8")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("scene", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    build(args.scene, args.output)
