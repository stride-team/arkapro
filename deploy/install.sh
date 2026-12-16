#!/usr/bin/env bash
# Executed inside an isolated staging folder on Stride.
set -euo pipefail
release=$1
[[ "$release" =~ ^[0-9a-f]{40}$ ]]
root=/opt/arkapro
route=/opt/traefik/dynamic/svc-arkapro.yml
test -d /opt/traefik/dynamic
docker network inspect proxy >/dev/null
if [[ -e "$route" ]]; then grep -qx '# ARKA PRO preview' "$route"; fi
if [[ ! -e "$root" ]]; then
    mkdir -m 0755 "$root"
    touch "$root/.arkapro-preview"
fi
test -f "$root/.arkapro-preview"
exec 9>"$root/.lock"
flock -w 60 9
dir="$root/releases/$release"
if [[ ! -d "$dir" ]]; then
    install -d -m 0755 "$root/releases"
    stage=$(mktemp -d "$root/releases/build.XXXXXXXX")
    chmod 755 "$stage"
    cp -R dist "$stage/"
    install -m 0644 deploy/{nginx.conf,compose.yaml,route.yml} "$stage/"
    chmod -R a+rX "$stage/dist"
    mv "$stage" "$dir"
fi
cd "$dir"
docker compose config --quiet
docker image inspect nginx:stable-alpine >/dev/null 2>&1 || docker pull nginx:stable-alpine
if ! docker compose up -d --wait --wait-timeout 65; then
    if [[ -s "$root/RELEASE" ]]; then
        previous=$(cat "$root/RELEASE")
        [[ "$previous" =~ ^[0-9a-f]{40}$ ]]
        (cd "$root/releases/$previous" && docker compose up -d --wait)
    fi
    exit 1
fi
install -m 0644 route.yml "$route.new"
mv "$route.new" "$route"
printf '%s\n' "$release" > "$root/RELEASE"
