# Design Brief — HerShield

## Direction
HerShield — An AI-powered empowerment app for girls combining safety tracking, cycle & mood intelligence, and private mental health support in one intimate, trustworthy interface.

## Tone
Refined minimalism with intentional protective depth: calm, approachable, and discreet without clinical coldness.

## Differentiation
Disguised mental health mode with discrete icons, hidden journaling tabs, and emergency-first design language that prioritizes user privacy and confidence.

## Color Palette

| Token      | OKLCH        | Role                              |
| ---------- | ------------ | --------------------------------- |
| background | 0.98 0.008 230 | Light cool off-white (light mode) |
| foreground | 0.18 0.015 230 | Deep cool navy text (light mode)  |
| card       | 1.0 0.004 230  | Pure white card surfaces          |
| primary    | 0.5 0.16 310   | Deep rose/magenta (empowerment)   |
| accent     | 0.6 0.15 170   | Teal (calm, secondary action)     |
| muted      | 0.94 0.01 230  | Light neutral (disabled state)    |

## Typography
- Display: Space Grotesk — confident modern headings and hierarchy
- Body: Figtree — warm, approachable paragraph text and UI labels
- Scale: hero `text-5xl md:text-6xl font-bold tracking-tight`, h2 `text-3xl font-bold`, label `text-sm font-semibold uppercase`, body `text-base`

## Elevation & Depth
Subtle shadow hierarchy on cards (0.18 dark mode card on 0.12 background); light mode uses 1.0 white cards with fine border (0.9) for depth without shadow lift.

## Structural Zones

| Zone    | Background | Border | Notes |
| ------- | ---------- | ------ | ----- |
| Header  | bg-primary with white text | none | Rose bar with emergency SOS affordance |
| Content | bg-background with 1.0 card zones | border-border (0.9) | Alternating white cards on light, 0.18 cards on dark |
| Footer  | bg-muted/40 | border-t border-border | Neutral navigation, discrete mode toggle |

## Spacing & Rhythm
Mobile-first spacious rhythm: 16px section gaps, 8px micro-spacing on labels, 12px card padding; desktop doubles spacing between major sections.

## Component Patterns
- Buttons: primary rose (0.5 0.16 310) with white text, rounded lg (10px); secondary outline with muted text; SOS red (destructive 0.55 0.22 25)
- Cards: 1.0 white (light) / 0.18 dark (dark mode), rounded lg, subtle border
- Badges: discrete pill shape (rounded-full) for mood/energy states, muted background
- Input: rounded md (6px), border-border, cool blue ring on focus (0.5 0.16 310)

## Motion
- Entrance: fade-in 300ms on route transitions
- Hover: all 200ms ease-out on interactive elements
- Decorative: subtle pulse (1.5s) on SOS button, no other animations

## Constraints
- No gradients (solid OKLCH tokens only)
- No shadows in light mode except fine borders
- SOS button always visible and accessible (top-right or floating)
- Discrete mode icon must be discreet but findable in footer
- All text must maintain AA+ contrast in both modes

## Signature Detail
Privacy shield icon integrated into the app chrome (header or navigation) as a visual reminder of end-to-end encryption and discrete mode protection — the defining feature that differentiates HerShield from generic health apps.
