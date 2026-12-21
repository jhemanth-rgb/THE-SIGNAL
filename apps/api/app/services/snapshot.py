"""Deterministic static scientific-content snapshot generator and verifier."""

import argparse
import json
from pathlib import Path
import sys

from app.schemas.content import ContentSnapshot, SnapshotPayload
from app.services.registry import ValidatedRegistry, load_and_validate_registry


DEFAULT_SNAPSHOT_PATH = (
    Path(__file__).resolve().parent.parent / "data" / "snapshot.v1.json"
)


def build_snapshot(registry: ValidatedRegistry) -> ContentSnapshot:
    """Build a deterministic, provenance-verified snapshot from a validated registry."""
    return ContentSnapshot(
        schema_version=registry.schema_version,
        dataset_version=registry.dataset_version,
        applicable_fda_label=registry.applicable_fda_label,
        content_hash=registry.content_hash,
        counts=registry.counts,
        payload=SnapshotPayload(
            citations=registry.citations,
            chapters=registry.chapters,
            mechanism=registry.mechanism,
            indications=registry.indications,
            glossary=registry.glossary,
        ),
    )


def serialize_snapshot(snapshot: ContentSnapshot) -> str:
    """Serialize snapshot deterministically so repeated builds are byte-identical."""
    return json.dumps(
        snapshot.model_dump(mode="json"),
        indent=2,
        sort_keys=True,
        ensure_ascii=False,
    ) + "\n"


def generate_snapshot_file(data_dir: Path, output_path: Path) -> ContentSnapshot:
    """Validate datasets, build snapshot, and write reproducibly to output_path."""
    registry = load_and_validate_registry(data_dir)
    snapshot = build_snapshot(registry)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(serialize_snapshot(snapshot), encoding="utf-8")
    return snapshot


def verify_snapshot_file(data_dir: Path, snapshot_path: Path) -> bool:
    """Verify an existing snapshot file matches current validated datasets and hash."""
    registry = load_and_validate_registry(data_dir)
    expected = build_snapshot(registry)
    if not snapshot_path.exists():
        return False
    raw = json.loads(snapshot_path.read_text(encoding="utf-8"))
    actual = ContentSnapshot.model_validate(raw)
    return (
        actual.content_hash == expected.content_hash
        and actual.dataset_version == expected.dataset_version
        and serialize_snapshot(actual) == serialize_snapshot(expected)
    )


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Generate or verify THE SIGNAL content snapshot.")
    parser.add_argument(
        "--data-dir",
        type=Path,
        default=Path(__file__).resolve().parent.parent / "data",
    )
    parser.add_argument("--output", type=Path, default=DEFAULT_SNAPSHOT_PATH)
    parser.add_argument("--verify", action="store_true", help="Verify existing snapshot matches source data.")
    args = parser.parse_args(argv)

    if args.verify:
        ok = verify_snapshot_file(args.data_dir, args.output)
        if not ok:
            print("Snapshot verification failed: missing or out of sync.", file=sys.stderr)
            return 1
        print(f"Snapshot verified: {args.output}")
        return 0

    snapshot = generate_snapshot_file(args.data_dir, args.output)
    print(
        f"Snapshot generated: {args.output} "
        f"(version={snapshot.dataset_version}, sha256={snapshot.content_hash})"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
