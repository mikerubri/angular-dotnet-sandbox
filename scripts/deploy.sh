#!/usr/bin/env bash
# Deploy to a FAKE local server, for the exercise of module 1 of the course.
# The "server" is a folder (default artifacts/server, ignored by git):
#   releases/<commit>/api   the published API
#   releases/<commit>/web   the static files of the frontend
#   current                 the name of the active release (on a VPS: a symlink)
# The API of the active release listens on http://localhost:$PORT (default 5180,
# not the dev port 5094).
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SERVER="${SERVER_ROOT:-$ROOT/artifacts/server}"
PORT="${PORT:-5180}"
RELEASE="$(git -C "$ROOT" rev-parse --short HEAD)"   # the version is the commit
BUILD="$ROOT/artifacts/build/$RELEASE"
DEST="$SERVER/releases/$RELEASE"

# 1. Build
echo "==> 1. Build $RELEASE"
rm -rf "$BUILD"
dotnet publish "$ROOT/backend/src/Sandbox.Api" -c Release -o "$BUILD/api"
(cd "$ROOT/frontend" && npm ci && npm run build)
mkdir -p "$BUILD/web"
cp -r "$ROOT/frontend/dist/frontend/browser/." "$BUILD/web/"

# 2. Artifact: one package named after the commit
echo "==> 2. Artifact"
PKG="$ROOT/artifacts/sandbox-$RELEASE.tar.gz"
tar -czf "$PKG" -C "$BUILD" .
echo "Package: $PKG"

# 3. Transport: into a new folder of the server; the previous release stays intact
echo "==> 3. Transport to $DEST"
if [ -d "$DEST" ]; then
  echo "Release $RELEASE is already on the server: same commit, same code. Reactivating it."
else
  # Extract aside, then rename: a release folder exists only when it is complete
  rm -rf "$DEST.tmp"
  mkdir -p "$DEST.tmp"
  tar -xzf "$PKG" -C "$DEST.tmp"
  mv "$DEST.tmp" "$DEST"
fi

# 4. Activation: stop the running API, move the pointer, start the new release
echo "==> 4. Activation"
# Windows processes are stopped and started through PowerShell: a Git Bash PID
# does not stop the real dotnet process.
powershell.exe -NoProfile -Command "Get-NetTCPConnection -LocalPort $PORT -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id \$_.OwningProcess -Force }; exit 0"
sleep 2
if curl --silent --max-time 2 "http://localhost:$PORT/api/health" > /dev/null; then
  echo "Port $PORT is still in use: the old release would answer the verification." >&2
  exit 1
fi
echo "$RELEASE" > "$SERVER/current"
API_DIR="$(cygpath -w "$DEST/api")"
LOG="$(cygpath -w "$SERVER/api.log")"
powershell.exe -NoProfile -Command "Start-Process dotnet -ArgumentList '\"$API_DIR\\Sandbox.Api.dll\"','--urls','http://localhost:$PORT' -WorkingDirectory '$API_DIR' -RedirectStandardOutput '$LOG' -RedirectStandardError '$LOG.err' -WindowStyle Hidden" < /dev/null > /dev/null

# 5. Verification: the API answers and the frontend is there, or the script fails
echo "==> 5. Verification"
curl --fail --silent --retry 30 --retry-delay 1 --retry-connrefused \
  "http://localhost:$PORT/api/health"
echo
test -f "$DEST/web/index.html"
echo "Online: $RELEASE on http://localhost:$PORT (log: $SERVER/api.log)"
