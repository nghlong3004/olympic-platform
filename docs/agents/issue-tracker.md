# Issue tracker: GitHub

Issues and specs live in GitHub Issues. Run `gh` inside the clone so it infers the repository from the Git remote.

## Conventions

- **Publish to the issue tracker**: create an issue with `gh issue create --title "..." --body "..."`. For multiline content, use `--body-file <file>` instead of `--body`.
- **Fetch the relevant ticket**: `gh issue view <number> --json number,title,body,labels,comments`.
- **List issues**: `gh issue list --state open --json number,title,body,labels,comments --jq '[.[] | {number, title, body, labels: [.labels[].name], comments: [.comments[].body]}]'`. Adjust `--state` and `--label` as needed.
- **Create a sub-issue**: `gh issue create --parent <parent> ...` or `gh issue edit <parent> --add-sub-issue <child>` (`gh` 2.94+). With older versions, use `gh api --method POST repos/{owner}/{repo}/issues/<parent>/sub_issues -F sub_issue_id=<child-db-id>`. See **Blocking** below for database IDs. If sub-issues are unavailable, start the child body with `Part of #<parent>` and add the child to the parent's task list.
- **Comment**: `gh issue comment <number> --body "..."` or `gh issue comment <number> --body-file <file>`.
- **Apply or remove labels**: `gh issue edit <number> --add-label "..."` or `gh issue edit <number> --remove-label "..."`.
- **Close**: `gh issue close <number> --comment "..."`.

## Pull requests as a triage surface

**PRs as a request surface: no.**

GitHub shares one number space across issues and PRs. For an ambiguous reference such as `#42`, try `gh pr view 42` and fall back to `gh issue view 42`.

If the flag is set to `yes`, triage external PRs with the same labels and states as issues:

- **Read**: `gh pr view <number> --comments` and `gh pr diff <number>`.
- **List external PRs**: `gh api --paginate 'repos/{owner}/{repo}/pulls?state=open' --jq '.[] | select(.author_association | IN("OWNER","MEMBER","COLLABORATOR") | not) | {number, title, author: .user.login, author_association, labels: [.labels[].name]}'`.
- **Comment, label, or close**: `gh pr comment`, `gh pr edit --add-label` / `--remove-label`, or `gh pr close`.

## Wayfinding operations

- **Map**: `/wayfinder` uses a single issue labeled `wayfinder:map` with Notes, Decisions-so-far, and Fog sections.
- **Child ticket**: link each ticket to the map as a sub-issue using the conventions above. Label it `wayfinder:<type>` where `<type>` is `research`, `prototype`, `grilling`, or `task`.
- **Blocking**: use native GitHub issue dependencies. Get the blocker's numeric database ID with `gh api repos/{owner}/{repo}/issues/<number> --jq .id` (not the issue number or `node_id`). Run `gh api --method POST repos/{owner}/{repo}/issues/<child>/dependencies/blocked_by -F issue_id=<blocker-db-id>`. If dependencies are unavailable, add `Blocked by: #<number>, #<number>` near the top of the child body. A ticket is unblocked only when all blockers are closed.
- **Frontier**: list the map's open children in map order. Skip assigned issues and those with open blockers (`issue_dependencies_summary.blocked_by > 0` or an open issue in the `Blocked by` line). Select the first remaining ticket.
- **Claim**: as the session's first write, run `gh issue edit <number> --add-assignee @me`.
- **Resolve**: comment with the answer, close the ticket, then append a summary and link to the map's Decisions-so-far section.
