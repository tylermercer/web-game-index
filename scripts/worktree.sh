#!/usr/bin/env bash
# Creates a git worktree ready to build, or prepares an existing one.
#
#   pnpm worktree new <path> <branch> [<base>]   Add a worktree, then set it up.
#                                                Creates <branch> from <base>
#                                                (default origin/main) unless it exists.
#   pnpm worktree setup                          Set up the worktree you're in, for
#                                                one made some other way (e.g. by a tool).
#
# Setup links the main checkout's untracked env files, checks out the `lib`
# submodule, installs dependencies, and copies the main checkout's
# `assets-cache/`, so the first build reuses its cached assets (such as OG
# images) instead of regenerating them.
set -euo pipefail

usage() {
  sed -n '2,/^set /p' "$0" | grep '^#' | sed 's/^# \{0,1\}//'
  exit 1
}

main_checkout() {
  # The main checkout owns the shared .git directory; every worktree points at it.
  dirname "$(git rev-parse --path-format=absolute --git-common-dir)"
}

setup() {
  local here main
  here="$(git rev-parse --show-toplevel)"
  main="$(main_checkout)"

  if [[ "$here" == "$main" ]]; then
    echo "This is the main checkout; run setup inside a worktree." >&2
    exit 1
  fi
  cd "$here"

  echo "→ Linking env files from $main"
  shopt -s nullglob
  for file in "$main"/.env* "$main"/.dev.vars*; do
    local name
    [[ -e "$file" ]] || continue
    name="$(basename "$file")"
    # Tracked files (such as .env.pr-deploy.*) come with the checkout; only secrets need linking.
    if git -C "$main" ls-files --error-unmatch "$name" >/dev/null 2>&1; then continue; fi
    if [[ -e "$name" || -L "$name" ]]; then continue; fi
    ln -s "$file" "$name"
    echo "   $name"
  done
  shopt -u nullglob

  echo "→ Checking out the lib submodule"
  if [[ -d "$main/lib/.git" || -f "$main/lib/.git" ]]; then
    # Borrow objects from the main checkout's copy instead of cloning again.
    git submodule update --init --reference "$main/lib" lib
  else
    git submodule update --init lib
  fi

  echo "→ Installing dependencies"
  pnpm install --frozen-lockfile --prefer-offline

  if [[ -d "$main/assets-cache" ]]; then
    echo "→ Copying assets-cache ($(du -sh "$main/assets-cache" | cut -f1))"
    # A copy, not a shared directory: two builds writing one cache file at once could corrupt it.
    # Entries already here are kept; ones missing here are added.
    mkdir -p assets-cache
    # GNU cp (9.3+) spells "don't overwrite" --update=none, and --reflink makes the copy
    # nearly free where the filesystem supports it. macOS and older cp only have -n.
    cp -a --update=none --reflink=auto "$main/assets-cache/." assets-cache/ 2>/dev/null \
      || cp -a -n "$main/assets-cache/." assets-cache/
  else
    echo "→ No assets-cache in the main checkout yet; the first build here will be slow."
  fi

  echo "✓ $here is ready"
}

case "${1:-}" in
  new)
    [[ $# -ge 3 ]] || usage
    path="$2"
    branch="$3"
    base="${4:-origin/main}"
    git fetch --quiet origin
    if git show-ref --verify --quiet "refs/heads/$branch"; then
      git worktree add "$path" "$branch"
    else
      git worktree add -b "$branch" "$path" "$base"
    fi
    cd "$path"
    setup
    ;;
  setup)
    setup
    ;;
  *)
    usage
    ;;
esac
