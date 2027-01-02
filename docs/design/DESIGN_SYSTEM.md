# Olympic Platform design system

[Overview](../../README.md) · [Landing page](LANDING_PAGE.md) · [Student screens](STUDY_SPACES.md) · [Traceability](../product/TRACEABILITY.md)

## Tokens and layout

- The [legacy interactive prototype](prototype.html) opens directly. Keep Trang chủ, Ôn luyện, Cuộc thi and Vinh danh. Move navigation to the bottom on small screens and prioritize the clock and question controls in the exam room.
- [tokens.css](../../apps/web/src/styles/tokens.css) is the single source of web UI values. Edit variables there to update CSS and Tailwind utilities. Screen styles define layout and reference shared variables.
- Prefix colors with `--oh-`. Set `data-theme="dark"` on html for dark mode. The app bundles Be Vietnam Pro from Fontsource with its [OFL license](../../apps/web/public/licenses/be-vietnam-pro.txt). `tokens.css` loads weights 400, 500, 600 and 700.

Use `--oh-font-size` for body text and controls, `--oh-font-small` for captions and `--oh-font-title`, `--oh-font-section` and `--oh-font-subheading` for the three heading levels. <a id="req-ui-01"></a>**[UI-01](../product/TRACEABILITY.md#ui-01)** Mobile inputs SHALL use at least 16 px text to prevent automatic zoom and primary controls SHALL provide touch targets of at least 44 px.

Use `@variant max-md` for phones and `@variant max-lg` for narrow screens. Separately loaded CSS can use `@reference` to `src/index.css` to inherit Tailwind configuration without rebundling common CSS.

Following [Adobe Spectrum](https://spectrum.adobe.com/page/design-tokens/), use base values for scales, semantic variables for intent and dedicated variables for independently adjustable components. For example, `--oh-weight-medium` supplies `--oh-header-link-weight`. Map CSS variables to Tailwind utilities with [`@theme inline`](https://tailwindcss.com/docs/theme#referencing-other-variables).

`--oh-header-*` controls the header. `--oh-header-height` includes its bottom border. Allow growth with text size. Dimensions draw on [IBM Carbon](https://carbondesignsystem.com/components/UI-shell-header/style/) and [MUI Toolbar](https://github.com/mui/material-ui/blob/master/packages/mui-material/src/styles/createMixins.js).

Prefer semantic tokens such as `--oh-text`, `--oh-card-bg`, `--oh-button-bg` and `--oh-exam-time-low`. Keep Rating thresholds and badge rules out of CSS. Pair color with state text.

Check both themes at 390 px and 1,440 px. Describe loading, empty, error and success for each data screen. Mô phỏng and Giao diện controls belong to the prototype only.

## Landing page and color

<a id="req-ui-02"></a>**[UI-02](../product/TRACEABILITY.md#ui-02)** Guests SHALL see the landing page at `/`. The logo returns there and Trang chủ opens the `/home` feed. On opening `/` or signing in, route students and team leaders to the feed, lecturers to teaching, school representatives to the claims queue and administrators to the administration overview. Prefer a valid current internal destination after sign-in.

Authentication pages share landing colors, scenery and header. Prioritize the form at narrow widths. Keep four navigation items and hide quick creation during sign-in. Replace the management sidebar with a selector on small screens.

The [landing guide](LANDING_PAGE.md) describes content order, primary actions and component states. Use light blue backgrounds, navy text and blue primary buttons and chapter labels. Reserve gold for medals, ranks and light in artwork. Mountains and valleys illustrate content without depicting campus. Share header colors, typography and dimensions with the landing page. Align logo, content and actions via `--oh-layout-width` and `--oh-layout-inset`. Keep icons fixed with long text and wrap filters when space runs out. Pair the summit with an account invitation, followed by the experience, FAQ and school information. Label sample schedules as illustrative. Cite sources and dates for school news and keep it separate from verified achievements. Never present another organization's figures or logos as platform data.

## Loading states

<a id="req-ui-03"></a>**[UI-03](../product/TRACEABILITY.md#ui-03)** The landing page SHALL render at startup while rankings and posts wait for session resolution before API calls. Use `Skeleton` per data block and `PageSkeleton` for screen loads. Retain action feedback for saves and submissions. Use `EmptyState` for successful empty lists and offer retry on connection errors.

## Navigation and feedback

<a id="req-ui-04"></a>**[UI-04](../product/TRACEABILITY.md#ui-04)** The shared header SHALL default to 64 px on desktop and 56 px on phones, growing with enlarged text. The moon selects dark mode and the sun light mode. Switch header and content colors together. Pair the laurel icon with Vinh danh. Place sunrise behind the mountains using the authentication and practice palette.

<a id="req-ui-05"></a>**[UI-05](../product/TRACEABILITY.md#ui-05)** The locally rendered Google redirect slot SHALL stay 40 px high through loading, navigation and retry. Draw the matching logo variant for each theme, keep email and password controls stationary through failures, and describe retry feedback accessibly. Test keyboard activation, touch hit area, slow requests, cancellation and repeated activation. Hide the Google control once the API reports that Google is unavailable.

Use the shadcn/ui Toaster with Sonner for brief notices. Keep field errors and answer feedback inline. Avoid duplicate notices. Reserve mobile space for navigation and device safe areas.

## Document reader

<a id="req-ui-06"></a>**[UI-06](../product/TRACEABILITY.md#ui-06)** The reader SHALL accept file selection or drop into the empty frame. Keep the viewport fixed with a skeleton during opening and page redraw. Put tools below the document on phones and confine zoom scrolling to the viewport. Allow OCR cancellation and retain previous results on failure. Show file errors inline and allow reselection. Make OCR results editable. Restore focus to the opener when closing the dialog.

<a id="req-ui-07"></a>**[UI-07](../product/TRACEABILITY.md#ui-07)** The reader SHALL enforce the [document limits](../../README.md#document-reading-pdf-splitting-and-ocr) of 25 MB per file, 300 PDF pages, 32 megapixels per image and ten pages per OCR batch. Text-only extraction may exceed ten pages.
