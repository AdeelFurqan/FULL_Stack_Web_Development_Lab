#!/usr/bin/env bash
# Deploys one published version, checks it, and goes back to the previous version if it is broken.
# Usage: IMAGE_PREFIX=ghcr.io/<github-user> ./deploy.sh <image-tag>
# Needs docker-compose.yml and .env in the same folder.
set -euo pipefail
cd "$(dirname "$0")"

new_tag=${1:?Usage: deploy.sh <image-tag>}
: "${IMAGE_PREFIX:?Set IMAGE_PREFIX, for example ghcr.io/your-github-name}"
export IMAGE_PREFIX
old_tag=$(cat .deployed_tag 2>/dev/null || true)

release() {
  export IMAGE_TAG=$1
  docker compose up -d --no-build --wait --wait-timeout 120 &&
    docker compose exec -T web wget -q -O - http://127.0.0.1:8080/api/health
}

echo "Deploying $new_tag (currently running: ${old_tag:-nothing})"
IMAGE_TAG=$new_tag docker compose pull

if release "$new_tag"; then
  echo "$new_tag" > .deployed_tag
  echo
  echo "Deployed $new_tag"
  exit 0
fi

echo "Version $new_tag is not healthy. Last API logs:"
docker compose logs --tail 30 api || true
if [ -n "$old_tag" ]; then
  echo "Rolling back to $old_tag"
  release "$old_tag"
fi
exit 1
