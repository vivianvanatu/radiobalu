"""Extract a verified Actions archive with bounded, regular-file-only paths."""
import pathlib
import stat
import sys
import zipfile

archive, output = map(pathlib.Path, sys.argv[1:])
output = output.resolve()
if output.exists():
    raise ValueError("Candidate output must not exist")
with zipfile.ZipFile(archive) as source:
    entries = source.infolist()
    if len(entries) > 5000 or sum(item.file_size for item in entries) > 250 * 1024 * 1024:
        raise ValueError("Candidate exceeds extraction limits")
    seen = set()
    for item in entries:
        name = pathlib.PurePosixPath(item.filename)
        target = output.joinpath(*name.parts).resolve()
        kind = stat.S_IFMT(item.external_attr >> 16)
        if (not item.filename or "\\" in item.filename or name.is_absolute()
                or ".." in name.parts or ":" in item.filename
                or not target.is_relative_to(output) or target == output
                or kind not in (0, stat.S_IFREG, stat.S_IFDIR)
                or target in seen):
            raise ValueError("Unsafe candidate archive entry")
        seen.add(target)
    output.mkdir()
    source.extractall(output)
