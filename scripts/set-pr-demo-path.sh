#!/usr/bin/env bash
# Sets the page the PR deploy comment links to, for the current branch:
#
#   pnpm set-pr-demo-path /some/page/
#
# Writes PR_DEPLOY_DEMO_PATH to .env.pr-deploy.<branch-slug>, after deleting any other
# .env.pr-deploy.* files (such as ones from branches already merged). Commit the file with the
# PR. Each branch has its own file, so two PRs merged one after the other don't conflict over it.
# .github/workflows/pr-deploy.yml reads the file for the PR's branch, so the slug here must be
# worked out the same way as there.
set -euo pipefail

DEMO_PATH="${1:-}"
if [[ "$DEMO_PATH" != /* ]]; then
  echo "Usage: pnpm set-pr-demo-path /path/on/the/site/" >&2
  exit 1
fi

BRANCH=$(git branch --show-current)
if [[ -z "$BRANCH" ]]; then
  echo "Not on a branch." >&2
  exit 1
fi
SLUG=$(echo "$BRANCH" | tr '[:upper:]' '[:lower:]' | sed 's/[^a-z0-9]/-/g; s/--*/-/g; s/^-//; s/-$//')

rm -f .env.pr-deploy*
ENV_FILE=".env.pr-deploy.${SLUG}"
echo "PR_DEPLOY_DEMO_PATH=${DEMO_PATH}" > "$ENV_FILE"
echo "Wrote ${ENV_FILE}: PR_DEPLOY_DEMO_PATH=${DEMO_PATH}"
