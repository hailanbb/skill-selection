#!/usr/bin/env python3
"""Rebuild the layered wiki index from existing index entries.

Main index (04 wiki/index.md): sub-index table + concepts / entities / insights entries.
Sub-indexes (04 wiki/indexes/sources-*.md): source entries grouped by first-level archive
category (from each source page's original_path); a category larger than the part budget is
split into numbered parts. Entry lines are preserved verbatim; only grouping and order change.
Idempotent: rerun any time to rebalance. Use --dry-run to preview sizes without writing.
"""
from __future__ import annotations

import argparse
import datetime as dt
import math
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from validate_wiki import INDEX_MAX_BYTES, read_note  # noqa: E402

PART_BUDGET = 36 * 1024  # headroom below INDEX_MAX_BYTES for incremental appends
ENTRY = re.compile(r"^- \[\[(concepts|entities|insights|sources)/([^\]|#]+)")
SECTIONS = (("concepts", "概念页（concepts/）"), ("entities", "实体页（entities/）"),
            ("insights", "洞察页（insights/）"))


def collect(wiki: Path):
    files = [wiki / "index.md"] + sorted((wiki / "indexes").glob("*.md"))
    entries: dict[tuple[str, str], str] = {}
    for f in files:
        if not f.is_file():
            continue
        for line in f.read_text(encoding="utf-8-sig").splitlines():
            m = ENTRY.match(line)
            if m:
                entries.setdefault((m.group(1), m.group(2).strip()), line.rstrip())
    return entries


def category_of(wiki: Path, name: str) -> str:
    data, _ = read_note(wiki / "sources" / f"{name}.md")
    parts = str(data.get("original_path", "")).split("/")
    return parts[1] if len(parts) > 2 else "未分类"


def slug(cat: str) -> str:
    return "sources-" + re.sub(r"\.\s*", "-", cat, count=1).replace(" ", "")


def size(lines) -> int:
    return sum(len((l + "\n").encode("utf-8")) for l in lines)


def split_parts(lines):
    n = max(1, math.ceil(size(lines) / PART_BUDGET))
    if n == 1:
        return [lines]
    target = size(lines) / n
    parts, cur = [], []
    for line in lines:
        if cur and size(cur) + size([line]) > target and len(parts) < n - 1:
            parts.append(cur); cur = []
        cur.append(line)
    parts.append(cur)
    return parts


def frontmatter(today: str) -> list[str]:
    return ["---", 'type: "wiki_index"', f'last_updated: "{today}"', "---", ""]


def build(wiki: Path, today: str):
    entries = collect(wiki)
    by_kind: dict[str, list[tuple[str, str]]] = {"concepts": [], "entities": [], "insights": [], "sources": []}
    for (kind, name), line in entries.items():
        by_kind[kind].append((name, line))
    for kind in by_kind:
        by_kind[kind].sort(key=lambda item: item[0])

    groups: dict[str, list[str]] = {}
    for name, line in by_kind["sources"]:
        groups.setdefault(category_of(wiki, name), []).append(line)

    outputs: dict[Path, str] = {}
    table = []
    for cat in sorted(groups):
        parts = split_parts(groups[cat])
        links = []
        for i, part in enumerate(parts, 1):
            stem = slug(cat) + (f"-{i}" if len(parts) > 1 else "")
            title = f"# 来源摘要索引：{cat}" + (f"（第 {i}/{len(parts)} 部分）" if len(parts) > 1 else "")
            body = frontmatter(today) + [title, "", "返回 [[index|知识库索引]]", ""] + part
            outputs[wiki / "indexes" / f"{stem}.md"] = "\n".join(body) + "\n"
            links.append(f"[[indexes/{stem}]]")  # no alias: '|' would break the table
        table.append(f"| {cat} | {len(groups[cat])} | {' · '.join(links)} |")

    counts = {k: len(v) for k, v in by_kind.items()}
    redirects = 0
    for kind in ("concepts", "entities"):
        for name, _ in by_kind[kind]:
            try:
                if read_note(wiki / kind / f"{name}.md")[0].get("type") == "redirect":
                    redirects += 1
            except (ValueError, OSError):
                pass
    main = frontmatter(today) + [
        "# 知识库索引", "",
        f"> 由 AI 协助维护；全部页面均可追溯至 `06 已归档/`。当前资产：概念主笔记 {counts['concepts']} 篇｜"
        f"实体主笔记 {counts['entities']} 篇｜来源摘要 {counts['sources']} 篇｜洞察 {counts['insights']} 篇｜"
        f"迁移入口 {redirects} 篇。", "",
        "返回 [[_home|知识库首页]] · 查看 [[log|操作日志]]", "",
        "> 查询顺序：先在本页按概念 / 实体 / 洞察定位；需要来源摘要时，再读下表对应的分索引。"
        f"每个索引文件不超过 {INDEX_MAX_BYTES // 1024} KB，由 `scripts/split_index.py` 重排。", "",
        "## 来源摘要分索引（indexes/）", "",
        "| 一级分类 | 篇数 | 分索引 |", "| :--- | ---: | :--- |", *table, "",
    ]
    for kind, heading in SECTIONS:
        main += [f"## {heading}", ""]
        main += [line for _, line in by_kind[kind]] or ["- 暂无"]
        main += [""]
    outputs[wiki / "index.md"] = "\n".join(main).rstrip("\n") + "\n"
    return outputs, len(entries)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("vault", type=Path)
    parser.add_argument("--wiki", default="04 wiki")
    parser.add_argument("--today", default=dt.date.today().isoformat())
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    wiki = (args.vault / args.wiki).resolve()
    outputs, total = build(wiki, args.today)
    for path, text in sorted(outputs.items()):
        kb = len(text.encode("utf-8")) / 1024
        flag = " OVER" if kb * 1024 > INDEX_MAX_BYTES else ""
        print(f"{kb:6.1f} KB  {path.relative_to(wiki).as_posix()}{flag}")
    print(f"entries={total}")
    if args.dry_run:
        return 0
    (wiki / "indexes").mkdir(exist_ok=True)
    stale = set((wiki / "indexes").glob("sources-*.md")) - set(outputs)
    for path, text in outputs.items():
        path.write_text(text, encoding="utf-8", newline="\n")
    for path in stale:
        path.unlink()
        print(f"removed stale {path.name}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
