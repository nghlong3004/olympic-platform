# HUMG Olympic landing page

## What goes on a page

Start with the person arriving, their decision and the observable outcome. The shell owns identity, global navigation and session state. The main landmark has one page title, the primary action, then sections in decision order. Each section answers one question. The footer gives a way back and identifies the institution.

A landing page needs an audience, a concrete offer, evidence the visitor can inspect and an obvious next step. It can also answer questions that block that step, identify the institution and give returning users a shorter path. Add counts, endorsements or live dates only when there is a reliable source and they help the decision.

Here the visitor is a student arriving at `/`. They can try a question without signing in, then open a real subject library or create an account. A signed-in visitor goes straight to `/home`.

## Reading order and ownership

| Area | Student question | Content and outcome |
| --- | --- | --- |
| Shared navigation | Where am I? | HUMG Olympic mark, four product destinations, theme and sign-in. The logo returns guests to the introduction. |
| Introduction | Is this for me? | One H1, the university and purpose, registration and a shortcut to the example. A mountain illustration extends the triangular mark. |
| Feature explorer | How does it work? | Named choices, previous and next controls, a short explanation, an interactive problem or clearly marked example rows, and one link to the corresponding public page. |
| Frequent questions | When do I need an account? | Independently expandable answers on guest access, entering a contest and results. |
| Footer | Where can I go from here? | School website and address, public feed and account access. |

The route owns page order. Keep the shared navigation in the shell. The explorer owns its selected feature and preserves the answer across feature changes during a visit. Keep illustrative content local to this feature, separate from the API, scores and account history.

## How to split a component

1. Define one job and its inputs. Split at an independent interaction, a repeated structure or a change of data source. Keep single-use text and icons with their parent.
2. Put the accessible name first. Follow with content, actions close to the content they affect, then feedback and recovery. A static component only needs the parts that apply.
3. Use links for destinations and buttons for local actions. Keep state with its smallest persistent owner. Mark the selected option with text or a symbol and programmatic state in addition to colour.
4. Define behavior for narrow screens, keyboard input, touch and motion preferences. For remote content specify pending, empty, error with retry and ready states.

| Component | Inputs and parts | State and recovery |
| --- | --- | --- |
| Feature controls | Ordered feature labels, icons, active index, selection handler | One pressed choice. Previous and next wrap. Keep focus on the control used. |
| Practice example | Sample subject, prompt, answer options, selection and change handler | Initial hint, incorrect answer with a clue, correct answer with reasoning. Retry in place. Announce the result politely. |
| Schedule and awards | Example label, subject and time or award per row | Read-only examples. The link alongside opens real data. |
| FAQ disclosure | Question, answer, expansion indicator | Native summary toggles each answer via click, touch, Enter or Space. |

Session checking, retry after a connection error and redirect remain with the existing app shell. The static examples have no network loading or empty state.

## Layout and feedback

Use Be Vietnam Pro, navy text, blue actions and orange on the summit. Use landing tokens for both themes. Keep copy and the example on a shared grid. Stack copy, illustration and example on phones, with room for the fixed bottom navigation. Keep touch targets at least 44 px, visible focus and Vietnamese diacritics clear.

On entry the mountain rises into view once behind the copy. Keep controls usable throughout. Press feedback uses the shared 150 ms token. Indicator transitions reverse from their current position. Feature changes update content immediately, with no autoplay or queued actions. Reduced motion removes travel and shows the final state immediately.
