# React Component Integration Notes

## Current repo state

This repository does **not** currently support:

- React
- TypeScript
- Tailwind CSS
- shadcn/ui

The current codebase is a static site made of:

- `index.html`
- `styles.css`
- `script.js`

## Files added for the requested component

- `components/ui/testimonials-columns-1.tsx`
- `components/ui/demo.tsx`

`/components/ui` is the default shadcn/ui component destination. Keeping shared UI primitives there matters because:

- shadcn generators and docs assume that folder by default
- alias imports like `@/components/ui/...` stay predictable
- reusable UI stays separate from route/page files
- future components from shadcn can be added without reorganizing imports

## Default path guidance

- Components path: `components/ui`
- Global styles path in Next.js: `app/globals.css`
- Global styles path in Vite React: `src/index.css`

Because this repo has neither `app/globals.css` nor `src/index.css`, Tailwind styles are not configured yet.

## Required dependency

Install:

```bash
npm install motion
```

If your app does not already include icon support for other components, install:

```bash
npm install lucide-react
```

This testimonials component does not require any icons right now.

## Recommended setup via shadcn CLI

If you want this component to actually run inside this repo, first convert the project into a React + TypeScript + Tailwind app.

Example with Vite:

```bash
npm create vite@latest . -- --template react-ts
npm install
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

Configure Tailwind content paths:

```ts
// tailwind.config.ts
content: ["./index.html", "./src/**/*.{ts,tsx}"]
```

Add Tailwind to your main stylesheet:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

Then initialize shadcn:

```bash
npx shadcn@latest init
```

Choose:

- TypeScript: `yes`
- Tailwind CSS: `yes`
- Components path: `components`
- Import alias: `@/*`

After that, move or copy the added files into the live app structure your framework uses, keeping the UI primitive in:

```text
components/ui/testimonials-columns-1.tsx
```

## Suggested usage

Best placement in the app:

- home page social proof section
- landing page between feature highlights and CTA
- product marketing page

Expected responsive behavior:

- 1 column on small screens
- 2 columns from `md`
- 3 columns from `lg`

Data/props expected by the component:

- `testimonials`: array of `{ text, image, name, role }`
- `duration`: optional animation speed per column
- `className`: optional visibility/layout classes

State management:

- none required

Assets:

- image URLs only
- I replaced placeholder avatars with stable Unsplash image URLs
