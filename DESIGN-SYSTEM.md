# XUANWU — Visual Design System

**Direction:** Modern minimalism × restrained futurism  
**Brand:** 玄武  
**Accent:** white / silver  
**Language:** English  
**Theme:** dark graphite first

## 1. Color tokens

Use neutral colors only as the primary identity. Avoid green, cyan, purple, and saturated neon as dominant accents.

| Token | Value | Use |
| --- | --- | --- |
| `--color-bg` | `#0B0D10` | Main canvas |
| `--color-surface` | `#121519` | Cards and panels |
| `--color-surface-raised` | `#191E23` | Hover and raised surfaces |
| `--color-border` | `#30363D` | Quiet dividers |
| `--color-border-strong` | `#555D67` | Active boundaries |
| `--color-text` | `#F3F5F7` | Main text |
| `--color-text-secondary` | `#B0B7C0` | Supporting text |
| `--color-text-muted` | `#858E99` | Metadata only |
| `--color-accent` | `#DDE2E8` | Silver focus and highlights |
| `--color-accent-strong` | `#FFFFFF` | Strong emphasis |

Color is not the only way to communicate state. Add text labels, icons, and shape changes where required. Verify real contrast ratios before release rather than relying on appearance alone.

## 2. Typography

- Use a highly readable system sans-serif stack; no remote font dependency in the first release.
- Use a restrained monospace face only for terminal output, code, metadata, and technical labels.
- Hero heading: strong scale and short line lengths, not excessive all-caps.
- Body text: comfortable reading width and line height.
- Keep labels small but never so small that essential information becomes difficult to read.

## 3. Layout and spacing

- Main content max-width: approximately 1160–1200px.
- Desktop: asymmetric but balanced two-column hero and project layouts.
- Mobile: single-column flow, no horizontal overflow, generous touch targets.
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 80, 112px.
- Cards: consistent internal rhythm and clear separation between title, description, metadata, and actions.

## 4. Surfaces and geometry

- Thin neutral borders; subtle surface contrast instead of excessive shadows.
- Small-to-medium corner radii; avoid excessive pill shapes.
- Use grids, hairline rules, precise coordinates, and simple geometric motifs sparingly.
- Reserve visual emphasis for the creator name, featured work, and primary actions.

## 5. Motion

- Use short, purposeful transitions (roughly 140–220ms).
- Animate opacity and small positional changes; avoid large parallax or continuous effects as defaults.
- No mandatory full-screen intro.
- Disable non-essential motion under `prefers-reduced-motion: reduce`.
- Pause canvas loops when the related section is off-screen or the tab is hidden.

## 6. Interaction states

Every interactive control needs:
- default, hover, active, disabled, and keyboard-focus states;
- a visible focus indicator with sufficient contrast;
- accessible name and correct semantic element;
- a touch-friendly target on mobile.

Use links for navigation and buttons for actions. Do not style inert text to look interactive.

## 7. Signature components

### Hero
Display 玄武, the approved one-line bio, one primary “Explore projects” action, and a GitHub link. A restrained geometric visual can provide personality without competing with the text.

### Project card
Show project name, problem/purpose, status, relevant stack, and clear “Live demo” / “Source” actions. Do not display unverified metrics or empty rating bars.

### Project detail
Tell a compact story: context → decision → implementation → result/evidence → limitations.

### Console
A compact terminal with an obvious prompt, command suggestions, help output, and a safe command allowlist. It must not pretend to be a real server shell.

### Local guide
A clean chat surface that describes its limits honestly when it uses prepared responses rather than live AI.

### Footer
Repeat the creator identity and only the social channels supplied by the creator.

## 8. Responsive checkpoints

Check at minimum:
- 320px and 375px mobile;
- 768px tablet;
- 1024px laptop;
- 1440px desktop.

The layout must remain understandable without hover, mouse, animation, or wide screens.
