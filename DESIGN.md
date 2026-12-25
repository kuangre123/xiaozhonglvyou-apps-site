# DESIGN.md — CrazyAIAgent Warm Studio Minimal Design System

## 1. Visual Theme & Atmosphere
CrazyAIAgent adopts a **Warm Studio Minimal** aesthetic inspired by editorial design-tool directories (`spacedesign.art`) and independent Apple software studios. The interface uses a calm warm-paper canvas (`#FAF9F6`), pure white flat hairline cards (`#FFFFFF`), and warm sand product stages (`#F3F1EC`) that let real iPhone and macOS screenshots stand out without visual noise. Density is comfortable and airy, avoiding neon gradients, heavy drop shadows, all-caps green body copy, and multi-row SEO pill clutter.

## 2. Color Palette & Roles
| Semantic Role | Token | Hex / Value | Usage |
| :--- | :--- | :--- | :--- |
| Canvas Background | `--paper` | `#FAF9F6` | Page background, translucent header base |
| Elevated Card Surface | `--paper-strong` | `#FFFFFF` | App cards, guide cards, FAQ items, tool index container |
| Secondary / Stage Surface | `--sand` | `#F3F1EC` | Screenshot frames, secondary pill buttons, privacy band, footer |
| Primary Hairline Border | `--line` | `#EAE7E1` | Standard 1px card, divider, and table borders |
| Emphasized Border | `--line-strong` | `#DCD7CC` | Hover border state, sand-band separators, form inputs |
| Primary Ink | `--ink` | `#111111` | Headings, brand title, primary monochrome CTA background |
| Primary Ink Hover | `--ink-hover` | `#27272A` | Primary CTA hover background |
| Secondary Body Ink | `--ink-soft` | `#57554F` | Paragraphs, card descriptions, footer links |
| Muted Meta Ink | `--muted` | `#78756E` | Monospace platform/version badges, eyebrow labels, indices |
| Semantic Accent | `--blue` | `#059669` | Status dots, active focus outline tint, subtle verification ticks |
| Semantic Accent Deep | `--blue-deep` | `#047857` | Text links requiring WCAG AA contrast on light surfaces |
| Accent Wash | `--mist` | `#ECFDF5` | Quick verdict highlight tint and on-device status banners |
| Focus Ring | `--focus-ring` | `rgba(17,17,17,.22)` | Keyboard focus-visible indicator |

## 3. Typography Rules
- **Primary Sans**: `-apple-system, BlinkMacSystemFont, "SF Pro Display", "PingFang SC", "Hiragino Sans GB", Inter, ui-sans-serif, system-ui, sans-serif`
- **Technical Mono**: `ui-monospace, "SF Mono", Menlo, Monaco, Consolas, monospace`

| Role | Font | Size | Weight | Line Height | Letter Spacing | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Hero H1 | Primary Sans | `clamp(36px, 4.6vw, 54px)` | `800` | `1.08` | `-0.025em` | Homepage & landing page primary headline |
| Section H2 | Primary Sans | `clamp(26px, 3vw, 36px)` | `700` | `1.15` | `-0.02em` | Section headers (always left-aligned stacked) |
| Card H3 | Primary Sans | `19px–21px` | `700` | `1.25` | `-0.015em` | Flagship app card & guide titles |
| Body Copy | Primary Sans | `15px–16px` | `400` | `1.6` | `0` | Descriptions, hero lede, FAQ answers |
| Card Meta / Eyebrow | Technical Mono | `12px–13px` | `500` | `1.4` | `0.02em` | Platform versions (`iOS 17.4+`), index numbers (`01`–`05`) |
| Primary CTA | Primary Sans | `14px` | `600` | `1` | `0` | Monochrome `#111111` buttons |

## 4. Component Stylings
- **Primary Button (`.button-primary`, `.store-link`, `.nav-cta`)**: Background `#111111`, text `#FFFFFF`, `border-radius: 999px` (nav CTA `10px`), `min-height: 44px`, padding `0 20px`. Hover: `#27272A`, `translateY(-1px)`. Active: `translateY(0)`. Disabled: `opacity: .45; cursor: not-allowed`. Focus-visible: `outline: 3px solid var(--focus-ring); outline-offset: 2px`.
- **Secondary Button (`.button-secondary`)**: Background `#F3F1EC`, text `#111111`, `1px solid #E5E1D8`. Hover: background `#EBE7DF`, border `#D5CFC4`. Active: `#E4DFD5`. Disabled: `opacity: .45`. Focus-visible: `3px solid var(--focus-ring)`.
- **Flagship App Card (`.app-card`)**: `#FFFFFF` surface, `1px solid #EAE7E1`, `border-radius: 20px`, zero resting shadow. Top `.app-shot-stage` (`#F3F1EC`, `height: 224px`) frames a real iPhone or macOS screenshot. Bottom `.app-card-footer` holds **exactly 1 primary CTA + compact inline text links** (never 3–5 stacked pill buttons). Hover: `border-color: #D4CFC5`, `box-shadow: 0 8px 24px rgba(17,17,17,.05)`.
- **App Icon (`.app-icon`)**: `48×48px` (secondary `40×40px`), `border-radius: 12px`, `border: 1px solid #EAE7E1`, `background: #F3F1EC` so light-colored icons never appear blank.
- **Indexed Free Tools List (`.tool-index-list`)**: Single `#FFFFFF` container (`border: 1px solid #E5E1D8`, `border-radius: 20px`) inside a `#F3F1EC` band, rows separated by `1px solid #F0EDE6` with monospace index (`01`–`06`), bold title, calm description, and right-aligned `↗` affordance.
- **Navigation (`.site-header`)**: Sticky `rgba(250,249,246,.88)` with `backdrop-filter: blur(18px)` and `1px solid #EAE7E1` bottom divider.
- **Inputs & Accordions**: `#FFFFFF` fill, `1px solid #DCD7CC`, `border-radius: 12px–16px`, focus border `#111111`.

## 5. Layout Principles
- **Spacing Scale**: `4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 80px`.
- **Container Max Width**: `1160px` (`width: min(1160px, calc(100% - 40px))`).
- **Grid Rules**:
  - Core 4 flagship apps: `2×2` equal grid on desktop (`gap: 20px`), `1` column below `760px`.
  - Secondary 5 apps shelf: `5` equal columns on desktop (`>= 1040px`) with zero orphan slot, `2` columns on tablet, `1` column on mobile.
  - Core pillar guides: `3×2` equal grid on desktop, `2` columns on tablet, `1` column on mobile.
  - Footer: `4` balanced columns on desktop, `2` on tablet, `1` on mobile.
- **Alignment**: Section headers ALWAYS stack vertically left-aligned (`kicker` → `h2` → `p`), never split across opposite sides of the page.

## 6. Depth & Elevation
- **Flat Hairline First**: Default cards rely on `1px solid #EAE7E1` border contrast against `#FAF9F6`, NOT box shadows.
- **Shadow Tiers**:
  - `--shadow-sm`: `0 1px 2px rgba(17,17,17,.03)` (resting subtle inputs/pills)
  - `--shadow-md`: `0 8px 24px rgba(17,17,17,.05)` (card hover state)
  - `--shadow-device`: `0 16px 36px rgba(17,17,17,.12)` (real iPhone/Mac screenshots inside warm sand stages only)
- Never stack multiple shadows on a single container.

## 7. Do's and Don'ts
- **Do** showcase real product screenshots (`assets/*.webp`) inside `#F3F1EC` warm sand stages on both English and Chinese homepages.
- **Do** keep card actions strictly to 1 primary `#111111` CTA plus clean inline text links.
- **Do** keep body descriptions in normal sentence case (`#57554F`).
- **Don't** use dark teal/purple gradient hero slabs or clashing navy privacy bands.
- **Don't** apply `text-transform: uppercase` to paragraph/card descriptions (`<strong> + <span>`).
- **Don't** leave orphan half-rows in secondary app grids or unframed white app icons.
- **Don't** use inline `style=""` attributes (strict CSP `style-src-attr 'none'`).

## 8. Responsive Behavior
- **Breakpoints**: Desktop `>= 1040px`, Tablet `761px–1039px`, Mobile `<= 760px` (verified down to `390×844` and `354×780`).
- **Touch Targets**: All buttons, tabs, nav links, and tool rows maintain `>= 44px` interactive height.
- **Mobile Collapse**: Hero stacks copy above the framed iPhone preview (`max-width: 240px`); 2×2 flagship grid and 5-up secondary shelf collapse cleanly to single-column cards with `0px` horizontal overflow.

## 9. Agent Prompt Guide
- **Quick Tokens**: Canvas `#FAF9F6` · Card `#FFFFFF` · Sand Stage `#F3F1EC` · Border `#EAE7E1` · Ink `#111111` · Body `#57554F` · Muted `#78756E` · Accent `#059669`.
- **Card Prompt**: *"Build a CrazyAIAgent flagship app card on `#FFFFFF` with `1px solid #EAE7E1` and `20px` radius. Place a `224px` `#F3F1EC` top stage framing the real `.webp` device screenshot, followed by a `48px` bordered icon, title, monospace platform tag, concise 2-line summary, and a footer row with one `#111111` pill CTA and plain text sublinks."*
- **Section Prompt**: *"Place a left-aligned stacked header (monospace muted kicker, `#111111` H2, `#57554F` subtitle) above flat hairline white cards on `#FAF9F6`, alternating with `#F3F1EC` sand bands separated by `1px solid #E5E1D8`."*
