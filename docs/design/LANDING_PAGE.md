# HUMG Olympic landing page

## What goes on a page

Start with the person arriving, their decision and the observable outcome. The shell owns identity, global navigation and session state. The main landmark has one page title, the primary action, then sections in decision order. Each section answers one question. The footer gives a way back and identifies the institution.

A landing page needs an audience, a concrete offer, evidence the visitor can inspect and an obvious next step. It can also answer questions that block that step, identify the institution and give returning users a shorter path. Keep sample counts, quotes and dates visibly labelled as illustrations. Publish them as real activity only after verifying their source and permission to share.

Here the visitor is a student arriving at `/`. They can try a question without signing in, then open a real subject library or create an account. A signed-in visitor lands on their role’s workspace. Students and team leaders start at `/home`.

## Reading order and ownership

| Area | Student question | Content and outcome |
| --- | --- | --- |
| Shared navigation | Where am I? | Four destinations, theme and sign-in. The translucent desktop header retreats on a downward scroll and returns on upward travel or keyboard focus. Keep the mobile bottom bar accessible. |
| Introduction | Is this for me? | The primary link jumps to the worked example. Registration is available alongside it. |
| Feature tour | How does it work? | Five checkpoints link the worked example, competition schedule, rankings, student posts and verified achievements. Each has a public destination. |
| Frequent questions | When do I need an account? | Independently expandable answers on guest access, registration, contests, results, practice and privacy. |
| Registration and footer | What next? | Describe registration with email or Google, practice and competition. Link to registration, official schedules, the library, teams, feed, account help and university details. |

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

Render the introduction immediately while the shell checks the session. Show skeletons for rankings and posts until the guest session is confirmed. Use the same role home as the navigation logo. If the check fails, keep the public introduction at `/` available. Other routes retain the connection error and retry action.

## Editorial content and examples

The two practice subjects each have eight short exercises in [mathSamples.ts](../../apps/web/src/features/materials/mathSamples.ts). These are adaptations of problems in the [Vietnam Mathematical Society’s 2024 proceedings](https://www.vms.org.vn/post/ky-yeu-cua-ky-thi-olympic-toan-hoc-sinh-sinh-vien-2024), including proposals from HUMG. Each exercise cites its paper or proposal and links to the PDF page, counting the cover. Keep these examples separate from assessed questions. Each answer index starts at zero. Changing subjects opens the first exercise in that subject and retains previous answers until the visitor leaves the landing page.

Edit [examples.ts](../../apps/web/src/features/landing/examples.ts) to change illustrative contest dates and deadlines (DD/MM/YYYY) and fallback rankings. Each schedule row expands independently. The ranking and feed use public API data when available.

[HUMG news](../../apps/web/src/features/university/data/humg.json) contains short editorial summaries in descending publication order. Each record has a university article ID, canonical HTTPS URL, publication date, subject, display headline and original summary. Check the facts manually against the source. Run `node scripts/verify-humg.mjs` from `apps/web` to verify the URLs, article headings and dates when updating the collection. The website uses the checked-in snapshot and links to the sources. No remote fetching occurs during rendering or CI.

The final preview cycles through university stories. The public archive at `/humg` filters by subject and publication year. The home feed offers the most recent news if community posts are empty. Editorial records stay separate from the platform’s verified awards, rankings and accounts.

## Layout and movement

Use Be Vietnam Pro for the interface. Accent selected title phrases with Newsreader Medium Italic. The local Latin and Vietnamese subsets come from [Fontsource](https://fontsource.org/fonts/newsreader) under the [SIL Open Font License](../../apps/web/public/licenses/newsreader.txt). Keep both shared palettes. The hero and its seven chapters use different mountain photographs. Load the hero eagerly at high priority and defer the rest. The photographs are scenery, separate from university news and student achievements. See [photo sources and credits](../../apps/web/src/features/landing/photos/README.md).

- Preserve native scrolling, the opening sunrise, the starry night sky and the shared navigation. Fade the summit into the practice landscape on browsers with scroll timelines. Keep the layout usable with motion disabled.
- [Landscape.tsx](../../apps/web/src/features/landing/Landscape.tsx) selects local WebP assets at two sizes. Each chapter owns a decorative photograph and keeps it out of keyboard navigation and accessible names.
- On widescreen displays alternate the position of the copy and shade the corresponding side of each photograph. In portrait and on small screens show the full photograph at its original proportions. Keep the introductory heading, description and actions together against one sky. Let the actions overlap the sky above the summit. Start each following chapter on the softened lower edge of its photo. Keep controls distinct and let additional content expand below the image. Use object-fit and focal points to protect image proportions. Keep the global navigation available.
- Keep the star field behind the title. On mobile use a smaller texture and animate half the individual stars. Pause the clouds at night and pause sky animations outside the viewport. The moon selects dark mode and the sun selects light mode. Apply the header, sky and content palette in the same frame.
- Give the two introductory links the same height and retain their native destinations. [GlareHover](../../apps/web/src/features/landing/GlareHover.tsx) adapts the streak profile and sweep direction from [React Bits](https://reactbits.dev/animations/glare-hover) under its [license](../../apps/web/public/licenses/react-bits.md). Run a single Web Animations sweep on pointer entry, touch or keyboard focus. Skip the effect with reduced motion.
- Keep preview headings text-only. [PreviewCarousel](../../apps/web/src/features/landing/PreviewCarousel.tsx) adapts the [React Bits Carousel](https://reactbits.dev/components/carousel) loop and slide positioning under the same license. A visible question advances after 15 seconds. Community items and university news advance after 8 seconds. Support swiping, manual navigation and pausing. Stop automatic changes on interaction and when reduced motion is requested. Skip timers while the page is hidden or less than half of the preview is visible.
- Show real ranking rows and recent public posts when available. With an empty ranking, label the sample scores. With an empty feed, offer writing tips. Practice examples, the sample schedule and university stories never update student records.
- With reduced motion switch directly between static scenes and skip smooth jumps. Preserve all navigation and example interactions.
