# MedicalBillingStar — Front-End Architecture

> Enterprise-grade foundation v1.0 · Healthcare / RCM Website
> Designed for scalability, maintainability, and clean WordPress conversion.

---

## Table of Contents

1. [Folder Structure](#folder-structure)
2. [CSS File Architecture](#css-file-architecture)
3. [Design System Summary](#design-system-summary)
4. [Container & Layout System](#container--layout-system)
5. [Typography Scale](#typography-scale)
6. [Spacing System](#spacing-system)
7. [Naming Convention (BEM)](#naming-convention)
8. [WordPress Conversion Guide](#wordpress-conversion-guide)
9. [Quick Reference Cheat Sheet](#quick-reference-cheat-sheet)

---

## Folder Structure

```
MedicalBillingStar/
│
├── assets/
│   ├── css/
│   │   ├── base.css          ← Design tokens, CSS reset, global typography
│   │   ├── layout.css        ← Container system, section system, grid, flex
│   │   ├── components.css    ← Buttons, cards, nav, forms, hero, badges
│   │   ├── utilities.css     ← Atomic utility classes (spacing, color, text)
│   │   └── responsive.css    ← Breakpoints, responsive overrides, print
│   │
│   ├── js/
│   │   ├── main.js           ← Entry point, scroll behavior, init
│   │   ├── menu.js           ← Mobile nav toggle, mega menu, accessibility
│   │   └── animations.js     ← Scroll reveal (IntersectionObserver), counters
│   │
│   ├── images/               ← Optimized images (WebP preferred, SVG for icons)
│   └── fonts/                ← Self-hosted fonts (optional — currently using Google Fonts)
│
├── components/               ← Reusable HTML partials
│   ├── header.html           ← Top navigation bar (includes mega menu)
│   ├── footer.html           ← Site footer with columns
│   ├── hero.html             ← Hero section template
│   ├── mega-menu.html        ← Mega dropdown navigation
│   └── cards.html            ← Service card, stat card, testimonial card examples
│
├── pages/                    ← Complete page HTML files
│   ├── index.html            ← Homepage
│   ├── services.html         ← Services overview
│   ├── product.html          ← Product/technology page
│   ├── blog.html             ← Blog listing
│   └── contact.html          ← Contact + free audit form
│
├── partials/                 ← Sub-templates (forms, CTAs, alerts)
│   └── (add as needed)
│
└── ARCHITECTURE.md           ← This file
```

### Why This Structure?

| Folder | Purpose |
|---|---|
| `assets/css/` | Split by responsibility — not one bloated file |
| `assets/js/` | Lightweight vanilla JS — no framework dependency |
| `components/` | HTML fragments that map 1:1 to WordPress template parts |
| `pages/` | Full page assemblies — easy to hand to a developer or convert |
| `partials/` | Repeating snippets (contact forms, CTA blocks, alert banners) |

---

## CSS File Architecture

### Load Order (critical — must match `<head>`)

```html
<link rel="stylesheet" href="assets/css/base.css" />       <!-- 1st: tokens + reset -->
<link rel="stylesheet" href="assets/css/layout.css" />     <!-- 2nd: structure -->
<link rel="stylesheet" href="assets/css/components.css" /> <!-- 3rd: UI patterns -->
<link rel="stylesheet" href="assets/css/utilities.css" />  <!-- 4th: overrides -->
<link rel="stylesheet" href="assets/css/responsive.css" /> <!-- 5th: breakpoints -->
```

### What Goes Where

**base.css** — The single source of truth for all design tokens.
- All CSS custom properties (`--color-*`, `--fs-*`, `--space-*`)
- CSS reset / normalize
- Global typography (`h1`–`h6`, `p`, `a`, `code`, etc.)
- Scroll behavior, selection color, scrollbar styling

**layout.css** — Structural skeleton.
- Container system (`.container`, `.container-wide`, `.container-xl`, etc.)
- Section system (`.section`, `.section-lg`, `.section-hero`)
- Grid system (`.grid`, `.grid-2` through `.grid-6`, `.grid-auto-*`)
- Flexbox utilities (`.flex-center`, `.flex-between`, `.stack-*`)
- Page-level wrappers (`#site-wrapper`, `.site-header`, `.site-footer`)

**components.css** — Reusable UI building blocks.
- Button system (primary, accent, outline, ghost — 4 sizes)
- Card system (base, elevated, featured, stat, service, testimonial)
- Navigation (navbar, mega menu, mobile toggle)
- Forms (inputs, selects, labels, validation states)
- Hero (eyebrow, headline, actions, trust signals)
- Badges, tags, dividers, process steps

**utilities.css** — Single-purpose helper classes.
- Text (alignment, color, size, weight, transform)
- Spacing (`.mt-*`, `.mb-*`, `.py-*`, `.px-*`)
- Background colors, borders, shadows, radius
- Width/height, object-fit, hover effects, gradients

**responsive.css** — All media queries live here — nowhere else.
- Root font/spacing scale adjustments per breakpoint
- Grid column collapses
- Navigation mobile transformation
- Section padding reductions
- Responsive display utilities (`.hide-sm`, `.show-md`, etc.)

---

## Design System Summary

### Color Philosophy

The palette is built on three axes:

| Role | Color | Hex | Use |
|---|---|---|---|
| Primary | Deep Navy | `#0B2454` | Headings, nav background, authority elements |
| Secondary | Royal Blue | `#1253A4` | Links, icons, secondary CTAs |
| Accent | Brand Orange | `#F96B2B` | Primary CTAs, highlights, hover accents |
| Background | Cool White | `#F5F8FD` | Page background (avoids harsh pure white) |
| Text Primary | Near-Black Navy | `#0A1628` | Headings |
| Text Body | Rich Navy-Blue | `#2C3E6B` | Body copy |

Every color has a full scale (`-50` through `-900`) defined in `base.css`, so you're never guessing a hover state — just use the next step down: `--color-primary-800` is the hover of `--color-primary-700`.

### Why Not Pure Black Text?

Standard `#000000` on white creates harsh contrast that feels like a printout. Using navy-tinted text (`#0A1628`, `#2C3E6B`) gives the same WCAG AA contrast rating with a softer, more premium finish — exactly what enterprise healthcare sites like Optum and Waystar use.

---

## Container & Layout System

### Container Widths

| Class | Max Width | Use Case |
|---|---|---|
| `.container-narrow` | 760px | Blog articles, legal pages, readable prose |
| `.container-sm` | 960px | Testimonials, form pages, compact sections |
| `.container` | 1200px | Standard sections — most of the site |
| `.container-wide` | 1400px | Feature grids, pricing tables, wider layouts |
| `.container-xl` | 1600px | Hero sections, marketing moments |
| `.container-full` | 100% | Full-bleed background sections (put container inside) |

### Why 1400px Wide Instead of 1280px Standard?

At 1440px monitor width (the most common among healthcare admin users), a 1280px container leaves 80px of empty margin per side — visible and awkward. A 1400px container with `2.5rem` gutter feels intentionally wide and premium, matching enterprise products like R1 RCM and Waystar's marketing site.

### Section Rhythm

```
.section       → padding-block: 96px   (standard breathing room)
.section-sm    → padding-block: 64px   (compact, stats bars, dividers)
.section-lg    → padding-block: 128px  (feature showcases)
.section-hero  → padding-block: 128px + min-height: 80vh
```

---

## Typography Scale

### The Scale (rem → px at 16px root)

| Token | rem | px | Use |
|---|---|---|---|
| `--fs-2xs` | 0.6875 | 11px | Legal text, micro labels |
| `--fs-xs` | 0.75 | 12px | Tiny metadata, badges |
| `--fs-sm` | 0.875 | 14px | Captions, footer links, tags |
| `--fs-base` | 1.0625 | 17px | Body text (slightly larger than standard) |
| `--fs-md` | 1.125 | 18px | Lead text, body-large |
| `--fs-lg` | 1.25 | 20px | Small headings, feature titles |
| `--fs-xl` | 1.5 | 24px | Card titles, h4 |
| `--fs-2xl` | 1.875 | 30px | h3, sub-section titles |
| `--fs-3xl` | 2.25 | 36px | h2, section titles |
| `--fs-4xl` | 3.0 | 48px | h1, page titles |
| `--fs-5xl` | 3.75 | 60px | Hero titles |
| `--fs-6xl` | 4.5 | 72px | Hero display |
| `--fs-7xl` | 5.5 | 88px | XL hero display (use rarely) |

### Why 17px Base Instead of 16px?

16px is the browser default. Healthcare audiences often include older users, administrators, and clinical staff who read long documents. A 17px base (`1.0625rem`) improves readability without requiring explicit zoom and aligns with how enterprise SAAS products like Epic, Waystar, and Salesforce Health Cloud render body copy.

### Fluid Typography

Headings use `clamp()` for smooth scaling between breakpoints without abrupt jumps:
```css
h1 { font-size: clamp(var(--fs-4xl), 5.5vw, var(--fs-6xl)); }
h2 { font-size: clamp(var(--fs-3xl), 4vw, var(--fs-5xl)); }
```

---

## Spacing System

### Numeric Scale (base unit: 4px)

| Token | rem | px |
|---|---|---|
| `--space-1` | 0.25 | 4 |
| `--space-2` | 0.5 | 8 |
| `--space-3` | 0.75 | 12 |
| `--space-4` | 1.0 | 16 |
| `--space-6` | 1.5 | 24 |
| `--space-8` | 2.0 | 32 |
| `--space-10` | 2.5 | 40 |
| `--space-12` | 3.0 | 48 |
| `--space-16` | 4.0 | 64 |
| `--space-20` | 5.0 | 80 |
| `--space-24` | 6.0 | 96 |
| `--space-32` | 8.0 | 128 |

### Semantic Aliases

```css
--space-xs:      8px   (icon margins, micro gaps)
--space-sm:      16px  (inline padding, tight component gaps)
--space-md:      24px  (card internal padding)
--space-lg:      40px  (card padding, section sub-gaps)
--space-xl:      64px  (section padding compact)
--space-xxl:     96px  (section padding standard)
--space-section: 80px  (default section rhythm)
--space-hero:    128px (hero vertical padding)
```

---

## Naming Convention

This system uses **BEM-inspired** naming with some pragmatic simplifications:

### Structure

```
.block                    Component name
.block__element           Part of the component
.block--modifier          Variant of the component
```

### Examples

```css
/* Card component */
.card                     ← block
.card__body               ← element
.card__header             ← element
.card--featured           ← modifier
.card--dark               ← modifier

/* Button component */
.btn                      ← block (base)
.btn-primary              ← modifier (intentionally flat, not .btn--primary)
.btn-lg                   ← size modifier
.btn-block                ← layout modifier

/* Navbar */
.navbar                   ← block
.navbar__menu             ← element
.navbar__link             ← element
.navbar__link.active      ← state (using class, not BEM &-style)
```

### Utility Prefix System

| Prefix | Purpose | Example |
|---|---|---|
| None | Component (`components.css`) | `.card`, `.btn`, `.hero` |
| `text-` | Text utilities | `.text-muted`, `.text-center` |
| `bg-` | Background | `.bg-primary`, `.bg-light` |
| `fw-` | Font weight | `.fw-bold`, `.fw-semibold` |
| `fs-` | Font size | `.fs-sm`, `.fs-xl` |
| `mt-`/`mb-`/`mx-` | Margin | `.mt-8`, `.mx-auto` |
| `pt-`/`pb-`/`py-` | Padding | `.py-16`, `.pb-0` |
| `d-` | Display | `.d-none`, `.d-flex` |
| `flex-` | Flexbox layout | `.flex-center`, `.flex-between` |
| `grid-` | Grid layout | `.grid-3`, `.grid-auto-md` |
| `hover-` | Hover effects | `.hover-lift`, `.hover-glow` |
| `shadow-` | Box shadow | `.shadow-lg`, `.shadow-accent` |
| `rounded-` | Border radius | `.rounded-xl`, `.rounded-full` |

---

## WordPress Conversion Guide

This architecture was built to make WordPress conversion straightforward. Here's the mapping:

### File → WordPress Template

| This Project | WordPress Equivalent |
|---|---|
| `pages/index.html` | `front-page.php` |
| `pages/services.html` | `page-services.php` |
| `pages/blog.html` | `archive.php` |
| `pages/contact.html` | `page-contact.php` |
| `components/header.html` | `header.php` |
| `components/footer.html` | `footer.php` |
| `components/hero.html` | ACF Flexible Content block or `template-parts/hero.php` |
| `components/cards.html` | `template-parts/card.php` |

### CSS → WordPress Enqueue

In `functions.php`:
```php
function mbs_enqueue_styles() {
    wp_enqueue_style('mbs-base',        get_template_directory_uri() . '/assets/css/base.css', [], '1.0');
    wp_enqueue_style('mbs-layout',      get_template_directory_uri() . '/assets/css/layout.css', ['mbs-base'], '1.0');
    wp_enqueue_style('mbs-components',  get_template_directory_uri() . '/assets/css/components.css', ['mbs-layout'], '1.0');
    wp_enqueue_style('mbs-utilities',   get_template_directory_uri() . '/assets/css/utilities.css', ['mbs-components'], '1.0');
    wp_enqueue_style('mbs-responsive',  get_template_directory_uri() . '/assets/css/responsive.css', ['mbs-utilities'], '1.0');
}
add_action('wp_enqueue_scripts', 'mbs_enqueue_styles');
```

### CSS Variables → ACF Color Fields

Since every color and size is a CSS variable, editors can override the design system at the block level using ACF fields that output inline `style` attributes with CSS variables:
```php
// In a template part:
$accent = get_field('custom_accent_color');
$style  = $accent ? "style=\"--color-accent: {$accent};\"" : '';
echo "<section class=\"section\" {$style}>";
```

### Why CSS Variables Make WordPress Easy

- No need to modify CSS files when a client wants a section with a different color — just override a variable inline.
- Components are self-contained — they only reference variables, not hardcoded values.
- Gutenberg full-site editing (FSE) supports CSS custom properties natively in `theme.json`.

### Gutenberg / theme.json Mapping

```json
{
  "settings": {
    "color": {
      "palette": [
        { "name": "Primary",   "slug": "primary",   "color": "#0B2454" },
        { "name": "Accent",    "slug": "accent",    "color": "#F96B2B" },
        { "name": "Secondary", "slug": "secondary", "color": "#1253A4" }
      ]
    },
    "typography": {
      "fontSizes": [
        { "name": "Small",  "slug": "sm",   "size": "0.875rem" },
        { "name": "Base",   "slug": "base", "size": "1.0625rem" },
        { "name": "Large",  "slug": "lg",   "size": "1.25rem" },
        { "name": "XL",     "slug": "xl",   "size": "1.5rem" }
      ]
    }
  }
}
```

---

## Quick Reference Cheat Sheet

### Most Used Patterns

```html
<!-- Standard page section -->
<section class="section bg-light">
  <div class="container-wide">
    <div class="section-header">
      <span class="text-eyebrow">Section Label</span>
      <h2 class="section-title mt-4">Section Heading</h2>
      <p class="section-subtitle">Supporting description text.</p>
    </div>
    <div class="grid grid-3 gap-lg">
      <!-- cards here -->
    </div>
  </div>
</section>

<!-- Hero section (dark gradient) -->
<section class="hero section-gradient section-hero">
  <div class="container-xl">
    <div class="grid grid-60-40 gap-xl items-center">
      <div class="hero__content">
        <div class="hero__eyebrow">Label</div>
        <h1 class="hero__headline text-inverse">Headline with <span class="highlight">accent</span></h1>
        <p class="hero__subtext">Subtext...</p>
        <div class="hero__actions">
          <a href="#" class="btn btn-accent btn-lg">Primary CTA</a>
          <a href="#" class="btn btn-outline-white btn-lg">Secondary</a>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- Service card -->
<article class="card card--service">
  <div class="card__icon"><!-- SVG icon --></div>
  <h3 class="h5 mb-2">Service Name</h3>
  <p class="text-muted fs-base lh-relaxed mb-6">Description...</p>
  <a href="#" class="btn btn-ghost p-0 fs-sm fw-semibold">Learn More →</a>
</article>

<!-- Stat card -->
<div class="card card--stat">
  <div class="stat-value" data-count="98" data-suffix="%">98%</div>
  <div class="stat-label">Clean Claim Rate</div>
</div>
```

---

*Architecture version 1.0 · MedicalBillingStar · Built for scalability and WordPress readiness.*
