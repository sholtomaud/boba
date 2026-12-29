# Moving a 1.x app to 2.0

Boba 2.0 has no bundler. Two short scripts in your app, `scripts/serve.ts` and `scripts/build.ts`, take the place of Vite, and the starter uses plain CSS in place of Tailwind.

**You don't have to move.** An app is a copy, so a 1.x app keeps working as it is. Stay on 1.x if your browser code imports npm packages: without a bundler, the browser can't find them.

## Before you start

2.0 needs newer browsers than 1.x:

| | Chrome | Firefox | Safari |
| --- | --- | --- | --- |
| Your users, for a production build | 118 | 146 | 17.4 |
| You, with the development server | 155 | 153 | 27.3 |

Safari 26.0 to 26.3 don't apply component CSS to text fields.

## Run the script

In your app's directory, with everything committed:

```bash
npx -p github:sholtomaud/boba boba-migrate
```

It makes the changes that are the same in every app, then lists what is left for you:

| In 1.x | In 2.0 | |
| --- | --- | --- |
| `import t from './x.html?raw'` | `import t from './x.html' with { type: 'text' }` | Done by the script |
| `:host` in component CSS | `:scope` | Done by the script |
| `import './styles/global.css'` in `main.ts` | A `<link>` in `index.html` | Done by the script |
| `vite`, `vite build`, `vite preview` | `scripts/serve.ts` and `scripts/build.ts` | Done by the script |
| CSS without `:host` applies to the whole page | It applies only inside its component | Move shared rules to `src/styles/global.css` |
| Tailwind classes | Plain CSS | [Rewrite them, or keep Tailwind](#keeping-tailwind) |
| `import.meta.env.VITE_…` | Not available | Put the values in a module of your own |
| npm packages in browser code | Not found by the browser | Copy the package's browser file into `public/`, or stay on 1.x |
| CSS or images imported in `.ts` files | Not available | Link them from HTML or CSS |

Then remove the packages you no longer need:

```bash
npm uninstall vite @tailwindcss/postcss postcss tailwindcss
```

Copy `webServer` from the [2.0 `playwright.config.js`](template/playwright.config.js) into yours, and run your checks: `npm run typecheck`, `npm test` and `npm run e2e`.

## Keeping Tailwind

Tailwind's own command can write a stylesheet that your app then serves like any other file.

1. `npm install -D @tailwindcss/cli` (keep `tailwindcss`), and delete `postcss.config.js`.
2. In `package.json`, compile the styles before serving and building:

   ```json
   "css": "tailwindcss -i src/styles/global.css -o public/tailwind.css",
   "start": "npm run css && node scripts/serve.ts",
   "dev": "npm run css && node scripts/serve.ts",
   "build": "npm run css && node scripts/build.ts",
   ```

3. In `index.html`, link `tailwind.css` instead of `src/styles/global.css`.
4. Add `public/tailwind.css` to `.gitignore`.

While you work on styles, run `npm run css -- --watch` in a second terminal. The page reloads when the file changes.

## Publishing

- Files keep their own names, without a hash. If your host tells browsers to cache files for long, visitors can get old files after a deploy. Set `Cache-Control: no-cache` for HTML, CSS and JavaScript, or a short time.
- `npm run build -- --base /path/` works as before. The output is `dist/`.
