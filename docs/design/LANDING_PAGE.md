# HUMG Olympic landing page

## What goes on a page

Start with the person arriving, their decision and the observable outcome. The shell owns identity, global navigation and session state. The main landmark has one page title, the primary action, then sections in decision order. Each section answers one question. The footer gives a way back and identifies the institution.

A landing page needs an audience, a concrete offer, evidence the visitor can inspect and an obvious next step. It can also answer questions that block that step, identify the institution and give returning users a shorter path. Keep sample counts, quotes and dates visibly labelled as illustrations. Publish them as real activity only after verifying their source and permission to share.

Here the visitor is a student arriving at `/`. They can try a question without signing in, then open a real subject library or create an account. A signed-in visitor goes straight to `/home`.

## Reading order and ownership

| Area | Student question | Content and outcome |
| --- | --- | --- |
| Shared navigation | Where am I? | Four destinations, theme and sign-in. The translucent desktop header retreats on a downward scroll and returns on upward travel or keyboard focus. Keep the mobile bottom bar accessible. |
| Introduction | Is this for me? | Registration and a shortcut to the worked example. Clouds drift above a layered mountain. |
| Feature tour | How does it work? | Five checkpoints link the worked example, competition schedule, rankings, student posts and verified achievements. Each has a public destination. |
| Frequent questions | When do I need an account? | Independently expandable answers on guest access, registration, contests, results, practice and privacy. |
| Registration and footer | What next? | Outline the three steps from email verification to competition. Link to registration, official schedules, the library, teams, feed, account help and university details. |

Keep the shell responsible for navigation. Each section owns its interaction and stays mounted when the visitor moves on. Preserve answers when revisiting a question. The map records reading position only. It never changes academic progress or awards.

## How to split a component

1. Define one job and its inputs. Split at an independent interaction, a repeated structure or a change of data source. Keep single-use text and icons with their parent.
2. Put the accessible name first. Follow with content, actions close to the content they affect, then feedback and recovery. A static component only needs the parts that apply.
3. Use links for destinations and buttons for local actions. Keep state with its smallest persistent owner. Mark the selected option with text or a symbol and programmatic state in addition to colour.
4. Define behavior for narrow screens, keyboard input, touch and motion preferences. For remote content specify pending, empty, error with retry and ready states.

| Component | Inputs and parts | State and recovery |
| --- | --- | --- |
| Practice example | Sample subject, prompt, answer options, selection and change handler | Initial hint, incorrect answer with a clue, correct answer with reasoning. Retry in place. Announce the result politely. |
| Public previews | Ranking rows and a carousel of recent posts | Keep illustrative material separate and visibly identified. Provide retry on failure and keep the full page links available. |
| FAQ disclosure | Question, answer, expansion indicator | Native summary toggles each answer via click, touch, Enter or Space. |

Render the introduction immediately while the shell checks the session. Show skeletons for rankings and posts until the guest session is confirmed. Redirect signed-in visitors to the feed. If the check fails, keep the public introduction at `/` available. Other routes retain the connection error and retry action.

## Replacing examples

Edit [examples.ts](../../apps/web/src/features/landing/examples.ts) to change sample questions, contest dates and deadlines (DD/MM/YYYY), activity counts, fallback rankings and award stories. Each subject selects one question. Each schedule row expands independently. The award button cycles through the stories. Keep at least one question and one story. Official links go to the platform pages, never to a sample record. The ranking and feed continue to use public API data when available.

## Layout and movement

Use Be Vietnam Pro, navy ink and a warm accent for the route. The summit and valley share one sky and sun. Keep the text area shaded and the route behind the content. Keep decorative graphics out of the accessibility tree.

- As the introduction leaves the viewport, lift and fade the text while the summit dissolves into the valley. Reverse the transition on upward scroll. Keep keyboard focus visible.
- Use native scrolling. Draw one thin curve from the peak through the five previews, questions and registration. Reveal the accent stroke by updating a single clip. Only measure the landscape and the sections when their layout changes.
- On wide screens alternate the copy and route. In portrait or short viewports guide the line along the edges. Keep the global mobile navigation at the bottom.
- Keep the existing theme preference and toggle. Daylight brings a warm sun and drifting clouds. Twilight covers the sky as the sun sinks behind the mountains. Scattered stars twinkle at night.
- Resolve each flight path before takeoff. A jet and its fading contrail use the same path, timing and direction. Choose a different path only after the jet leaves the screen. Ignore animation events from the wing light.
- Show real ranking rows and recent public posts when available. With an empty ranking, label the sample scores. With an empty feed, offer writing tips. The practice questions, schedule and award examples never update student records.
- With reduced motion keep the landscape still, disable the crossfade and skip smooth jumps. Preserve all navigation and example interactions.
