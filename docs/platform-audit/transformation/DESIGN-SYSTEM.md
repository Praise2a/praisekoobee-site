# Transformation Release 1 — design-system reference

The original user-selected brand is warm ivory, deep charcoal and muted champagne gold. Industrial teal serves application/learning actions, not the overall brand. The shared opt-in stylesheet `/design-system.css?v=transform1` supplies independent editorial tokens. Existing mathematical, chart, status and game palettes are not repurposed.

| Role | Light | Dark |
| --- | --- | --- |
| Reading background | #F5F1EA | #161513 |
| Card | #FFFCF7 | #1E1C19 |
| Secondary surface | #EEE6DA | #252320 |
| Primary text | #29241F | #ECE3DA |
| Supporting text | #51483D | #C4BCB1 |
| Brand foreground | #74551F | #D1B676 |
| Industrial teal | #096D64 | #8BE1D1 |
| Success | #285943 | #A6D7B7 |
| Warning | #795317 | #E8C67F |
| Critical | #9A3529 | #F2A698 |

## Typography
Cormorant Garamond/Georgia remains the editorial display serif; Inter (existing self-hosted font) is used for body/functional labels, with IBM Plex Sans/system fallbacks. Named scales: homepage title 36–72px, page title 32–60px, section title 28–44px, card title 20–28px, reading body 16–18px, supporting text 14–15px, labels 12px. Weight, contrast, moderate letter spacing and logical sections distinguish hierarchy rather than excessive uppercase. Existing app and mathematics fonts/layouts remain independent.

## Components
- `.pk-design-system`: an opt-in restructured editorial wrapper; do not wrap technical workspaces/figures.
- `.pk-design-wrap`, `.pk-design-section`, `.pk-design-kicker`, `.pk-design-heading` (add `--hero` or `--page` modifier), `.pk-design-lede`, `.pk-design-support`.
- `.pk-design-grid`: fluid grid; optional `--2`, `--3`, `--4` fixed-column modifiers. Narrow widths collapse to one column; content remains visible.
- `.pk-design-card` plus one modifier: `--executive` (gold top accent), `--framework` (gold side rule), `--learning` (teal), `--application` (teal; optional actual image, then body), `--resource` (quiet). Child roles: `__eyebrow`, `__image`, `__body`, `__title`, `__description`, `__meta`, `__tag`, `__action`; prefix all child names `pk-design-card`.
- `.pk-design-button`, `--secondary` and `--interactive` variants; native links/buttons, visible focus, 44px action sizing, wrapped long labels.
- `.pk-design-status--success`, `--warning`, `--critical` alongside textual descriptions (never color alone).

Example:
```html
<section class="pk-design-system pk-design-section">
  <div class="pk-design-wrap">
    <p class="pk-design-kicker">Practise with your own observations</p>
    <h2 class="pk-design-heading">Industrial simulation</h2>
    <div class="pk-design-grid">
      <article class="pk-design-card pk-design-card--application">
        <img class="pk-design-card__image" src="existing-screenshot.webp" alt="Describe the actual workspace">
        <div class="pk-design-card__body">
          <p class="pk-design-card__eyebrow">Engineering laboratory</p>
          <h3 class="pk-design-card__title">Existing application title</h3>
          <p class="pk-design-card__description">Short objective from the existing material.</p>
          <a class="pk-design-card__action" href="existing-application-url">Launch application</a>
        </div>
      </article>
    </div>
  </div>
</section>
```

Use real existing content and image assets; no new methodology, calculation, accreditation or technical rewrites are implied. Card descriptions are never ellipsized automatically. Where longer content is appropriate, use native details/summary or a dedicated destination instead.
