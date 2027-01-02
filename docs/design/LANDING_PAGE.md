# HUMG Olympic landing page

## What goes on a page

Start with the person arriving, their decision and the observable outcome. The shell owns identity, global navigation and session state. The main landmark has one page title, the primary action, then sections in decision order. Each section answers one question. The footer gives a way back and identifies the institution.

A landing page needs an audience, a concrete offer, evidence the visitor can inspect and an obvious next step. It can also answer questions that block that step, identify the institution and give returning users a shorter path. Keep sample counts, quotes and dates visibly labelled as illustrations. Publish them as real activity only after verifying their source and permission to share.

Here the visitor is a student arriving at `/`. They can try a question without signing in, then open a real subject library or create an account. A signed-in visitor lands on their role’s workspace. Students and team leaders start at `/home`.

## Reading order and ownership

| Area | Student question | Content and outcome |
| --- | --- | --- |
| Shared navigation | Where am I? | Four destinations, theme and sign-in. Keep the translucent desktop header pinned and use text labels. Show icons alongside labels on compact navigation. Keep the mobile bottom bar accessible. |
| Introduction | Is this for me? | The primary link jumps to the worked example. Registration is available alongside it. |
| Feature tour | How does it work? | Five checkpoints link the worked example, competition schedule, rankings, student posts and verified achievements. Each has a public destination. |
| Frequent questions | When do I need an account? | Independently expandable answers on guest access, registration, contests, results, practice and privacy. |
| Registration and footer | What next? | Describe registration with email or Google, practice and competition. Link to registration, official schedules, the library, teams, feed, account help and university details. |

Keep the shell responsible for navigation. Each section owns its interaction and stays mounted when the visitor moves on. Preserve answers when revisiting a question. Tour interactions stay local and never change academic progress or awards.

## How to split a component

1. Define one job and its inputs. Split at an independent interaction, a repeated structure or a change of data source. Keep single-use text and icons with their parent.
2. Put the accessible name first. Follow with content, actions close to the content they affect, then feedback and recovery. A static component only needs the parts that apply.
3. Use links for destinations and buttons for local actions. Keep state with its smallest persistent owner. Mark the selected option with text or a symbol and programmatic state in addition to colour.
4. Define behavior for narrow screens, keyboard input, touch and motion preferences. For remote content specify pending, empty, error with retry and ready states.

| Component | Inputs and parts | State and recovery |
| --- | --- | --- |
| Practice example | Sample subject, prompt, answer options, selection and change handler | Initial hint, incorrect answer with a clue, correct answer with reasoning. Retry in place. Announce the result politely. |
| Public previews | Ranking rows and a carousel of recent posts | Keep illustrative material separate and visibly identified. Provide retry on failure and keep the full page links available. |
| FAQ disclosure | Question, answer, expansion indicator | Accordion buttons toggle each answer via click, touch, Enter or Space. |

Render the introduction immediately while the shell checks the session. Show skeletons for rankings and posts until the guest session is confirmed. Use the same role home as the navigation logo. If the check fails, keep the public introduction at `/` available. Other routes retain the connection error and retry action.

## Editorial content and examples

The [2026 warmups](../../apps/web/public/data/warmups.json) include eight exercises per subject, loaded at runtime via [warmups.ts](../../apps/web/src/features/landing/warmups.ts). Each adapts one part of a written exam into a multiple-choice question with a hint and an explanation. Label it “Phỏng theo” and link the problem number to the matching page of the [original paper](../../apps/web/src/features/materials/papers.ts). Keep these public examples separate from assessed questions. Changing subjects opens the first exercise in that subject and retains previous answers until the visitor leaves the landing page. The study guides retain exercises from the 2024 proceedings.

The landing page and `/contests` share the [2027 student schedule](../../apps/web/public/data/olympiad.json) from [Notice 1 of the Vietnam Mathematical Society](https://www.vms.org.vn/post/thong-bao-so-1-olympic-toan-hoc-sinh-vien-va-hoc-sinh-nam-2027), loaded and parsed at runtime via [olympiad.ts](../../apps/web/src/features/university/data/olympiad.ts). Count calendar days in Asia/Ho_Chi_Minh to check-in on March 29. The opening and exams fall within the March 30 to April 2 programme. Show the event as active through April 3. The calendar download includes all six days. Start the landing preview at the next applicable milestone in Vietnam. Arrow keys and touch select milestones and show their details. Keep the countdown visible while switching dates. Show Vietnam’s current date separately from selection. Interpolate calendar-day progress between marker centers using each milestone’s first date and clamp it outside the published schedule. The last half-column includes the closing day. The schedule on `/contests` lists all four milestones together. Expand a date to read the details. This external event has no registration or scoring on the platform.

The ranking, feed, and verified awards use public API data when available, with honest empty and retryable error states rather than hardcoded fallback rows. Only request standings for a subject when it becomes active. Keep each subject’s top three in its own query cache.

[HUMG news](../../apps/web/public/data/humg.json) contains short editorial summaries in descending publication order, loaded at runtime via [news.ts](../../apps/web/src/features/university/data/news.ts). Each record has a university article ID, canonical HTTPS URL, publication date, subject, display headline and original summary. Check the facts manually against the source. Run `node scripts/verify-humg.mjs` from `apps/web` to verify the URLs, article headings and dates when updating the collection. The website fetches the checked-in static JSON snapshot at runtime and links to the sources; no third-party fetching occurs during rendering or CI. Keep only intentionally public learning and editorial datasets in `apps/web/public/data/`. Static hosts should return HTTP 404 for missing `/data/*.json` files and revalidate updates with `Cache-Control: no-cache` (as configured in `apps/web/nginx.conf`). To move any dataset to the backend API later, replace its `fetch*` function while keeping the same validator and TanStack Query hook.

The [HUMG report from 11 April 2026](https://humg.edu.vn/tin-tuc/chuc-mung-oi-tuyen-olympic-toan-hoc-humg-at-thanh-tich-cao-tai-ky-thi-olympic-to-9290) supplies the team, opening and closing photographs in `apps/web/public/humg`. Keep the 2026 Quy Nhơn caption with the team photo when illustrating the 2027 schedule. The four paper thumbnails in `public/study/2026` show the upper part of page one of the matching PDF.

The final preview cycles through university stories with the year and subject of each story. The public archive at `/humg` filters by subject and publication year. The home feed offers the most recent news if community posts are empty. Editorial records stay separate from the platform’s verified awards, rankings and accounts.

## Layout and movement

Use Be Vietnam Pro for the interface. Accent selected title phrases with Newsreader Medium Italic. The local Latin and Vietnamese subsets come from [Fontsource](https://fontsource.org/fonts/newsreader) under the [SIL Open Font License](../../apps/web/public/licenses/newsreader.txt). Keep both shared palettes. The hero and its seven chapters use different mountain photographs. Load the hero eagerly at high priority and defer the rest. The photographs are scenery, separate from university news and student achievements. See [photo sources and credits](../../apps/web/src/features/landing/photos/README.md).

- Preserve native scrolling, the opening sunrise, the starry night sky and the shared navigation. Fade the summit into the practice landscape on browsers with scroll timelines. Keep the layout usable with motion disabled.
- [Landscape.tsx](../../apps/web/src/features/landing/Landscape.tsx) selects local WebP assets at two sizes. Each chapter owns a decorative photograph and keeps it out of keyboard navigation and accessible names.
- From 64 rem, each scene below the Hero uses a full-bleed photograph with a focal point set for that section. Group each destination heading, metadata and preview in the leading reading column. Add a feathered backdrop behind that column using the current theme’s sky color. The FAQ uses two text groups within the same column. Preserve the stacked composition and mountain transitions on narrow screens. Keep the introductory heading, description and actions together against one sky. Let the actions overlap the sky above the summit and leave room for expanded content in every section.
- Keep the star field behind the title. On mobile use a smaller texture and animate half the individual stars. Pause the clouds at night and pause sky animations outside the viewport. The moon selects dark mode and the sun selects light mode. Apply the header, sky and content palette in the same frame.
- Give the two introductory links the same height and retain their native destinations. [GlareHover](../../apps/web/src/features/landing/GlareHover.tsx) adapts the streak profile and sweep direction from [React Bits](https://reactbits.dev/animations/glare-hover) under its [license](../../apps/web/public/licenses/react-bits.md). Run a single Web Animations sweep on pointer entry, touch or keyboard focus. Skip the effect with reduced motion.
- Put the direct destination link in each preview heading and align the headings on the shared gutter. Use the existing fonts and semantic type tokens for reading content and quiet metadata. Below the opening, keep scenery at the edge of the reading area and preserve focus outlines on every control. [PreviewCarousel](../../apps/web/src/features/landing/PreviewCarousel.tsx) adapts the [React Bits Carousel](https://reactbits.dev/components/carousel) loop and slide positioning under the same license. Change practice questions, posts and university stories with the arrow buttons or by swiping. The rankings use a subject selection and the schedule uses a horizontal timeline.
- Show real ranking rows and recent public posts when available. With an empty ranking, label the sample scores. With an empty feed, offer writing tips. Practice examples, the national schedule and university stories never update student records.
- With reduced motion switch directly between static scenes and skip smooth jumps. Preserve all navigation and example interactions.
