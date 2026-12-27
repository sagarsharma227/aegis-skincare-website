# AEGIS MEN

AEGIS MEN is a personal portfolio website exploring a modern men’s skincare shopping experience. It combines guided skin analysis, multilingual chatbot support, and need-based product discovery.

Created through vibe coding using zero-cost tools.

**Live website:** [AEGIS MEN](https://aegismen.vercel.app/)

## Campaign film · Best Skin in a Leading Role 🏆

[**Watch the AEGIS MEN film**](./campaign/aegis-men-best-skin.mp4?raw=true) · 38.67 seconds · 1080p · 24.8 MB

A man wakes up worried about his skin, takes the AEGIS AI quiz and follows the recommended Hero Kit routine. Twelve weeks later, he posts a selfie. By breakfast, the paparazzi are in his kitchen and he’s accepting a slice of toast as an award.

I created the film to show how the website’s skin analysis leads to a product recommendation. I used Google Flow for the footage and skin texture, then edited the phone screens for readability, matched the packaging to the storefront and timed the punchline to the music

## Overview

Visitors can explore products, routines, and bundles; complete a guided skin analysis; check ingredients; or ask the AEGIS AI chatbot for guidance.

## Key Features

### Skin Analysis

A four-question multiple-choice flow gathers information about a visitor’s skin. Visitors can add an optional daylight photo to support tailored routine suggestions.

### Multilingual Chatbot

The AEGIS AI chatbot supports English, Hinglish, and Hindi. Visitors can ask about skincare, ingredients, routines, shaving, sun care, and products.

### Product Discovery

Products can be explored by concern, skin type, ingredient, size, price, and category. Product details, routines, and bundles help connect browsing to individual needs.

### Shopping Interactions

The storefront includes product comparisons, wishlists, and shopping bag interactions.

### Ingredient Checker and Journal

An ingredient checker, skincare journal, and FAQ offer ways to explore skincare topics and product information.

### Animation and Responsive Design

Animated foreground sections, transitions, and pointer- and touch-responsive background effects add motion across desktop and mobile layouts.

## Design System

The visual direction combines editorial typography with warm neutral, charcoal, and olive tones.

- **Playfair Display** for editorial headings
- **Plus Jakarta Sans** for body copy and interface elements
- **JetBrains Mono** for technical labels

## Tech Stack

- React 19 and TypeScript
- Vite 6
- Tailwind CSS 4
- Express
- Google GenAI
- Motion
- Lucide React
- Vercel Analytics
- jsPDF

## Project Structure

```text
aegis-skincare-website/
├── api/
├── campaign/
│   └── aegis-men-best-skin.mp4
├── public/
├── scripts/
├── src/
├── .env.example
├── .gitignore
├── bun.lock
├── index.html
├── metadata.json
├── package.json
├── server.ts
├── tailwind.config.ts
├── tsconfig.json
├── vercel.json
├── vite-env.d.ts
└── vite.config.ts
```

## Run Locally

Install dependencies:

```bash
npm install
```

To enable AI features, add `GEMINI_API_KEY` to a local `.env` file. See `.env.example`.

Start the development server:

```bash
npm run dev
```

Build and start the production version:

```bash
npm run build
npm start
```

## Project Goals

- Make skincare product discovery easier to understand and navigate
- Connect people’s skincare needs with relevant product and routine information
- Explore how AI chat and guided, photo-assisted skin analysis can support a more personal website experience
- Bring responsive layouts and purposeful motion together in a cohesive storefront
- Explore what can be created through vibe coding with AI assistance at zero cost
