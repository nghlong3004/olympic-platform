# Domain docs

## Before exploring the codebase

This repository uses a single-context layout shared by `apps/web` and `apps/api`.

1. Read `GLOSSARY.md` at the repository root.
2. Read the architecture decision records (ADRs) in `docs/adr/` that affect the area you are working on.

If either is missing, proceed silently. The `domain-modeling` skill creates these documents only when a term or decision is settled. Do not suggest creating them up front.

## Use the glossary's vocabulary

Use the glossary's canonical terms in issue titles, refactoring proposals, hypotheses, and test names. Preserve the mapping between English terms and Vietnamese product language. Avoid synonyms the glossary explicitly rules out.

If a concept is missing, check whether an existing term already covers it. Note genuine gaps for `domain-modeling`.

## Flag ADR conflicts

If a proposal conflicts with an ADR, identify the ADR, explain why the decision merits reconsideration, and ask for a decision before overriding it.
