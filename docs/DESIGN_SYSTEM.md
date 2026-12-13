# KWS Flow Design System

Extracted directly from `reference/stitch-original/*/code.html` (`<script id="tailwind-config">` and inline `<style>`). All 20 exports share this exact token set.

## Tailwind Version

- **Tailwind CSS v3** (`^3.4.17`) with `@tailwindcss/forms` and `@tailwindcss/container-queries` (matching `https://cdn.tailwindcss.com?plugins=forms,container-queries`).

## Color Tokens

| Token | Hex | Usage |
|---|---|---|
| `primary` | `#1767E5` | Primary brand actions, active links, active tabs |
| `on-primary` | `#FFFFFF` | Text/icons on `primary` |
| `primary-container` | `#D9E2FF` | Avatar borders, secondary containers |
| `on-primary-container` | `#002C6F` | Text on `primary-container` and `primary-soft` |
| `primary-soft` | `#EEF0FF` | Active sidebar nav pill, soft badges |
| `deep-blue` | `#1046B5` | Gradient end (`from-primary to-deep-blue`), hover primary |
| `on-deep-blue` | `#FFFFFF` | Text on `deep-blue` |
| `background` / `surface` | `#EDF4FF` | Page canvas background |
| `on-background` / `on-surface` | `#101828` | Base text color |
| `surface-card` | `#FFFFFF` | Elevated cards, sidebar, drawers, modals |
| `on-surface-card` | `#101828` | Card foreground text |
| `surface-subtle` | `#F5F9FF` | Inner inset panels, table headers, input fills |
| `surface-glass` | `#F7FAFF` | Sticky header with `/85` opacity and `backdrop-blur-md` |
| `primary-text` | `#101828` | Headings & primary body copy |
| `secondary-text` | `#667085` | Secondary mobile labels & metadata |
| `muted-text` | `#555F73` | Descriptive copy, table headers, inactive nav |
| `border` | `#DCE6F4` | Standard 1px card/shell/table dividers |
| `border-strong` | `#BDC7DE` | Checkboxes, dashed upload borders, inactive waveform bars |
| `success` | `#16A34A` | Live dots, status indicators |
| `on-success` | `#272727` | Foreground on `success` |
| `success-container` | `#DCFCE7` | Positive status pills |
| `on-success-container` | `#005320` | Text inside `success-container` |
| `warning` | `#D97706` | Pending/paused status dots & icons |
| `on-warning` | `#2A2A2A` | Foreground on `warning` |
| `warning-container` | `#FFEDE3` | Needs review / pending pills |
| `on-warning-container` | `#6E3900` | Text inside `warning-container` |
| `error` | `#DC2626` | Error states, emergency stop |
| `on-error` | `#FFFFFF` | Text on `error` |
| `error-container` | `#FFEDEA` | Opt-out / DNC / issue pills |
| `on-error-container` | `#93000B` | Text inside `error-container` |

## Typography (`Inter`)

- Font family: `"Inter", sans-serif` across `display`, `headline`, `title`, `body`, `label`.
- Icon font: `Material Symbols Outlined` (`display: inline-block; width: 1em; height: 1em; line-height: 1 !important; box-sizing: content-box; overflow: hidden; white-space: nowrap; direction: ltr; vertical-align: middle; font-variation-settings: 'wght' 400, 'GRAD' 0, 'opsz' 24;`). Active nav icons use `'FILL' 1`.

| Scale Token | Size / Line Height / Tracking / Weight |
|---|---|
| `display-lg` | `36px` / `44px` / `-0.75px` / `700` |
| `display-lg-mobile` | `28px` / `34px` / `-0.5px` / `700` |
| `headline-lg` | `28px` / `36px` / `-0.5px` / `700` |
| `headline-lg-mobile` | `22px` / `28px` / `-0.25px` / `700` |
| `headline-md` | `20px` / `28px` / `-0.25px` / `600` |
| `headline-md-mobile` | `18px` / `24px` / `-0.2px` / `600` |
| `title-lg` | `17px` / `24px` / `-0.1px` / `600` |
| `title-md` | `15px` / `22px` / `0px` / `600` |
| `body-lg` | `15px` / `22px` / `0px` / `400` |
| `body-md` | `14px` / `20px` / `0px` / `400` |
| `body-sm` | `13px` / `18px` / `0px` / `400` |
| `label-lg` | `14px` / `20px` / `0px` / `600` |
| `label-md` | `12px` / `16px` / `0.1px` / `600` |
| `label-sm` | `11px` / `14px` / `0.2px` / `600` |

## Spacing, Radii, and Motion

- **Border Radius**: `sm` `8px`, `DEFAULT` `12px`, `button` `12px`, `button-lg` `16px`, `card` `20px`, `card-lg` `24px`, `full` `9999px`.
- **Spacing**: `gutter-xs` `4px`, `gutter-sm` `8px`, `gutter-md` `16px`, `gutter-lg` `24px`, `gutter-xl` `32px`, `section` `40px`, `page-margin` `32px`.
- **Transitions**:
  - `state-change`: `120ms`, `0ms` delay, `ease-out`
  - `surface-enter`: `240ms`, `0ms` delay, `cubic-bezier(0.2, 0, 0, 1)`
  - `surface-exit`: `160ms`, `0ms` delay, `cubic-bezier(0.3, 0, 1, 1)`

## Layout Shell Dimensions

- **Desktop Sidebar**: `w-[240px]`, sticky top, `bg-surface-card`, `border-r border-border`, `p-gutter-md` (`16px`).
- **Desktop Top Bar**: `h-16` (`64px`), `bg-surface-glass/85 backdrop-blur-md`, `border-b border-border`, `px-gutter-xl` (`32px`).
- **Desktop Main Container**: `p-gutter-xl` (`32px`), `max-w-[1200px] mx-auto` (or `max-w-[1120px]` in campaign wizard, `max-w-[920px]` in chat center).
- **Mobile Top Header**: `h-16` (`64px`), `px-gutter-md` (`16px`), `bg-surface-glass/85 backdrop-blur-md`, `border-b border-border`.
- **Mobile Bottom Navigation**: Fixed `h-[72px]`, `bg-surface-card/95 backdrop-blur-md`, `border-t border-border`, 4 tabs (`Today`, `Prospects`, `Calls`, `AI Employee`).
- **Mobile Floating Ask Billie Pill**: Fixed `bottom-24 right-4 z-30 h-12 rounded-full bg-gradient-to-r from-primary to-deep-blue text-on-primary shadow-lg`.
