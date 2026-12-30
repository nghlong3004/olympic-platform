# HUMG Olympic landing page

## What goes on a page

Start with the person arriving, their decision and the observable outcome. The shell owns identity, global navigation and session state. The main landmark has one page title, the primary action, then sections in decision order. Each section answers one question. The footer gives a way back and identifies the institution.

A landing page needs an audience, a concrete offer, evidence the visitor can inspect and an obvious next step. It can also answer questions that block that step, identify the institution and give returning users a shorter path. Add counts, endorsements or live dates only when there is a reliable source and they help the decision.

Here the visitor is a student arriving at `/`. They can try a question without signing in, then open a real subject library or create an account. A signed-in visitor goes straight to `/home`.

## Reading order and ownership

| Area | Student question | Content and outcome |
| --- | --- | --- |
| Shared navigation | Where am I? | Four destinations, theme and sign-in. The translucent desktop header retreats on a downward scroll and returns on upward travel or keyboard focus. Keep the mobile bottom bar accessible. |
| Introduction | Is this for me? | Registration and a shortcut to the worked example. Clouds, a pennant and a layered mountain echo the HUMG mark. |
| Feature tour | How does it work? | Five checkpoints link the worked example, competition schedule, rankings, student posts and verified achievements. Each has a public destination. |
| Frequent questions | When do I need an account? | Independently expandable answers on guest access, entering a contest and results. |
| Registration and footer | What next? | Plant the last flag, offer registration again and provide the feed, sign-in and university details. |

Keep the shell responsible for navigation. Each checkpoint owns its interaction and stays mounted when the visitor moves on. Preserve answers when revisiting a question. The map records reading position only. It never changes academic progress or awards.

## How to split a component

1. Define one job and its inputs. Split at an independent interaction, a repeated structure or a change of data source. Keep single-use text and icons with their parent.
2. Put the accessible name first. Follow with content, actions close to the content they affect, then feedback and recovery. A static component only needs the parts that apply.
3. Use links for destinations and buttons for local actions. Keep state with its smallest persistent owner. Mark the selected option with text or a symbol and programmatic state in addition to colour.
4. Define behavior for narrow screens, keyboard input, touch and motion preferences. For remote content specify pending, empty, error with retry and ready states.

| Component | Inputs and parts | State and recovery |
| --- | --- | --- |
| Summit bird | Daytime button anchored to the flagpole | Click, tap or use the keyboard to start a flight. Keep focus in place until landing, then allow another flight. |
| Practice example | Sample subject, prompt, answer options, selection and change handler | Initial hint, incorrect answer with a clue, correct answer with reasoning. Retry in place. Announce the result politely. |
| Public previews | Ranking rows and a carousel of recent posts | Keep illustrative material separate and visibly identified. Provide retry on failure and keep the full page links available. |
| FAQ disclosure | Question, answer, expansion indicator | Native summary toggles each answer via click, touch, Enter or Space. |

Session checking, retry after a connection error and redirect remain with the app shell.

## Layout and movement

Use Be Vietnam Pro, navy ink and orange flags. The illustration starts at the summit in the active theme. A full-screen backdrop of mountain ranges, pines and a changing sky continues behind the examples, questions and final registration link. Keep the text area shaded and the route behind the content. Keep decorative graphics out of the accessibility tree. The perched bird is a separate button.

- On entry the trail draws down from the summit flag. Clouds move at a different speed from the peak. The route continues straight into the valley without a second navigation bar.
- Use native scrolling. One curve runs from top to bottom through seven markers. A damped spring follows the reading position. Reveal the gold stroke down to the moving light. Plant and unfurl each pennant as the light reaches it. Scrolling back rewinds the same curve.
- Measure the sections again after a resize, a change to a preview or an expanded answer. On wide screens alternate the copy and markers. In portrait or short viewports keep flags above the text and run the stroke along the edges.
- Follow the cable car, bridge, observatory, campsite, lookout and signpost down to campus. The global mobile navigation stays at the bottom.
- Keep the existing theme preference and toggle. Daylight brings warm sun and flocks changing altitude. Twilight covers the sky as the sun sinks behind the mountains. At night three of twelve stylised zodiac outlines appear at a time, starting with the current month.
- Resolve each flight path before takeoff. A jet and its fading contrail use the same path, timing and direction. Choose a different path only after the jet leaves the screen. Ignore animation events from the wing light.
- Show real ranking rows and recent public posts when available. With an empty ranking, label the sample scores. With an empty feed, offer writing tips. The practice questions, schedule and award examples never update student records.
- With reduced motion keep the landscape still, update markers immediately and disable smooth jumps. Preserve all navigation and example interactions.
