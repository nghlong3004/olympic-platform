#!/usr/bin/env bash
# From an up-to-date main or a new task branch: git add <files>; ./scripts/ship.sh "type: summary"
# Run again on the same branch to resume after CI/review. Never stages files.
set -euo pipefail

die() { printf 'ship: %s\n' "$*" >&2; exit 1; }
[[ $# == 1 && $1 =~ [^[:space:]] && $1 != *$'\n'* ]] || die 'Usage: ./scripts/ship.sh "type: summary"'
message=$1
cd "$(git rev-parse --show-toplevel)"
branch=$(git symbolic-ref --short HEAD) || die 'Detached HEAD'
git diff --quiet && [[ -z $(git ls-files --others --exclude-standard) ]] || die 'Stage the intended files and set aside unrelated changes first.'
git diff --cached --check
if [[ $branch == main ]] && git diff --cached --quiet; then die 'Nothing staged on main.'; fi

origin=$(git remote get-url origin)
[[ $origin =~ ^(git@github.com:|https://github.com/)([^/]+/[^/]+)$ ]] || die 'Expected a GitHub origin.'
export GH_REPO=${BASH_REMATCH[2]%.git}
owner=$(gh api user --jq .login)
git fetch origin main
git merge-base --is-ancestor origin/main HEAD || die 'Update this branch from origin/main first.'
if [[ $branch == main ]]; then
  [[ $(git rev-parse HEAD) == $(git rev-parse origin/main) ]] || die 'Local main differs from origin/main.'
  branch="task/$(date -u +%Y%m%d-%H%M%S)-$(git write-tree | cut -c1-8)"
  git switch -c "$branch"
fi
[[ $branch =~ ^[a-zA-Z0-9_-]+/[a-zA-Z0-9._/-]+$ ]] || die 'Use a task branch such as feat/health.'

# Only publish new remote branches. A retry must refer to our own unchanged PR.
ref="refs/heads/$branch"
remote=$(git ls-remote --heads origin "$ref")
if [[ -n $remote ]]; then
  git diff --cached --quiet && [[ ${remote%%[[:space:]]*} == $(git rev-parse HEAD) ]] || die 'Remote branch exists and does not match this change.'
fi
if ! git diff --cached --quiet; then git commit -m "$message"; fi
sha=$(git rev-parse HEAD)
[[ $sha != $(git rev-parse origin/main) ]] || die 'No commits to ship.'
git diff --check origin/main...HEAD
git diff --stat origin/main...HEAD

(cd apps/web && pnpm lint && pnpm test && pnpm build)
(
  cd apps/api
  go mod verify
  if [[ -n $(git ls-files -- '*.go') ]]; then
    go test ./...
    go vet ./...
  fi
)
[[ -z $(git status --porcelain) && $(git rev-parse HEAD) == "$sha" ]] || die 'Working tree or HEAD changed during checks.'
if [[ -z $remote ]]; then git push -u origin "$ref:$ref"; fi
pr=$(gh pr list --base main --head "$branch" --state open --json url,isCrossRepository --jq '.[] | select(.isCrossRepository == false) | .url')
if [[ -z $pr ]]; then
  pr=$(gh pr create --base main --head "$branch" --title "$message" --body-file - <<EOF
## Summary

\`\`\`text
$(git diff --stat origin/main...HEAD)
\`\`\`

## Evidence

- **Before:** base $(git rev-parse --short origin/main).
  **After:** $(git rev-parse --short HEAD) passed diff checks, web lint/tests/build and Go module verification. Go tests and vet run when Go source exists.

## Merge Danger

**Door:** assess from the diff before approval.

**Blast Radius:** $(git diff --shortstat origin/main...HEAD)
EOF
  )
fi
printf '%s\n' "$pr"
# GitHub may take a few seconds to register the first check suites.
for attempt in {1..12}; do
  count=$(gh pr view "$pr" --json statusCheckRollup --jq '.statusCheckRollup | length')
  if (( count > 0 )); then break; fi
  sleep 5
done
(( count > 0 )) || die 'No CI checks registered. Leaving the PR open.'
gh pr checks "$pr" --watch --fail-fast
ready=$(gh pr view "$pr" --json author,baseRefName,headRefName,headRefOid,isCrossRepository,isDraft,mergeStateStatus,reviewDecision,latestReviews,statusCheckRollup --jq '
  select(.baseRefName == "main" and (.isCrossRepository | not) and (.isDraft | not)
    and .mergeStateStatus == "CLEAN" and (.reviewDecision == "APPROVED" or (.reviewDecision // "") == "")
    and all(.latestReviews[]; .state != "CHANGES_REQUESTED")
    and ([.statusCheckRollup[] | select(.conclusion == "SUCCESS") | .name] | contains(["api", "web"])))
  | [.author.login,.headRefName,.headRefOid] | join(":")')
[[ $ready == "$owner:$branch:$sha" ]] || die 'Missing approval, incomplete checks, or PR mismatch. Review on GitHub and rerun.'
threads=$(gh api graphql --paginate -F owner="${GH_REPO%/*}" -F repo="${GH_REPO#*/}" -F number="${pr##*/}" -f query='query($owner:String!, $repo:String!, $number:Int!, $endCursor:String) { repository(owner:$owner,name:$repo) { pullRequest(number:$number) { reviewThreads(first:100,after:$endCursor) { nodes { isResolved } pageInfo { hasNextPage endCursor } } } } }' --jq '.data.repository.pullRequest.reviewThreads.nodes[] | select(.isResolved == false)')
[[ -z $threads ]] || die 'Resolve review threads first.'
gh pr merge "$pr" --merge --match-head-commit "$sha"
[[ $(gh pr view "$pr" --json state,headRefOid --jq 'select(.state == "MERGED") | .headRefOid') == "$sha" ]] || die 'Merge not confirmed; keeping branch.'
[[ -z $(git status --porcelain) && $(git symbolic-ref --short HEAD) == "$branch" && $(git rev-parse HEAD) == "$sha" ]] || die 'Local state changed; keeping branch.'
git switch main
git pull --ff-only origin main
git merge-base --is-ancestor "$sha" origin/main || die 'Commit not on origin/main.'
[[ -z $(git for-each-ref --format='%(worktreepath)' "$ref") && $(git rev-parse "$ref") == "$sha" ]] || die 'Branch changed or checked out elsewhere.'
remote=$(git ls-remote --heads origin "$ref")
if [[ -n $remote ]]; then
  [[ $(gh api "repos/{owner}/{repo}/branches/${branch//\//%2F}" --jq 'select(.protected == false) | .commit.sha') == "$sha" ]] || die 'Remote branch changed or protected.'
  # Compare-and-delete: the lease rejects deletion if a new commit arrived.
  git push --force-with-lease="$ref:$sha" origin ":$ref"
fi
git branch -d -- "$branch"
