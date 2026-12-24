#!/usr/bin/env python3
# Restores the kit source from a bundle written by tools/pack-source.sh.
#   python3 tools/restore-source.py <bundle-file> <target-folder>
# Checks the sha256 in the first line before it unpacks. Refuses a target folder that already has apps/kit/src/.
import base64, hashlib, io, os, re, sys, tarfile

def main(bundle, target):
    lines = open(bundle, encoding="utf-8").read().splitlines()
    m = re.match(r"KIT-SOURCE-BUNDLE v(\d+) sha256=([0-9a-f]{64})$", lines[0])
    if not m:
        sys.exit("not a kit source bundle: " + lines[0][:80])
    raw = base64.b64decode("".join(l for l in lines if not l.startswith("#") and not l.startswith("KIT-")))
    if hashlib.sha256(raw).hexdigest() != m.group(2):
        sys.exit("checksum mismatch: the bundle is damaged; do not build from it")
    if os.path.exists(os.path.join(target, "apps", "kit", "src")):
        sys.exit("target already has apps/kit/src/: use an empty folder")
    os.makedirs(target, exist_ok=True)
    with tarfile.open(fileobj=io.BytesIO(raw), mode="r:gz") as t:
        for mem in t.getmembers():
            if mem.name.startswith("/") or ".." in mem.name.split("/"):
                sys.exit("unsafe path in bundle: " + mem.name)
        t.extractall(target, filter="data")
    print("restored v%s into %s" % (m.group(1), target))

if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit("usage: restore-source.py <bundle-file> <target-folder>")
    main(sys.argv[1], sys.argv[2])
