import{t as e}from"./index-CFdv_BzA.js";var t=`<div
  class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 transition-colors duration-200"
>
  <div class="flex flex-col lg:flex-row gap-10">
    <!-- VitePress Style Sidebar Navigation -->
    <aside class="lg:w-64 flex-shrink-0">
      <div class="sticky top-24 space-y-6">
        <div>
          <h3
            class="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3"
          >
            Documentation Overview
          </h3>
          <nav class="space-y-1 text-sm font-medium">
            <a
              href="#intro"
              class="flex items-center gap-2 px-3 py-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              <span class="w-1.5 h-1.5 rounded-full bg-slate-500"></span>
              Getting Started
            </a>
            <a
              href="#structure"
              class="flex items-center gap-2 px-3 py-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              <span class="w-1.5 h-1.5 rounded-full bg-slate-500"></span>
              Project Structure
            </a>
            <a
              href="#components"
              class="flex items-center gap-2 px-3 py-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              <span class="w-1.5 h-1.5 rounded-full bg-slate-500"></span>
              BaseComponent & Light DOM
            </a>
            <a
              href="#routing"
              class="flex items-center gap-2 px-3 py-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              <span class="w-1.5 h-1.5 rounded-full bg-slate-500"></span>
              Smart Client Routing
            </a>
            <a
              href="#state"
              class="flex items-center gap-2 px-3 py-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              <span class="w-1.5 h-1.5 rounded-full bg-slate-500"></span>
              State Management
            </a>
            <a
              href="#deployment"
              class="flex items-center gap-2 px-3 py-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              <span class="w-1.5 h-1.5 rounded-full bg-slate-500"></span>
              Build & Production Deployment
            </a>
          </nav>
        </div>

        <div
          class="p-4 rounded-xl bg-slate-100 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-300"
        >
          <div
            class="font-bold mb-1 flex items-center gap-1.5 text-slate-900 dark:text-slate-100"
          >
            <svg
              class="w-4 h-4 text-slate-600 dark:text-slate-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              stroke-width="2"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            How it runs
          </div>
          Tests and the CLI run on Node 26+ with native type stripping. Vite
          serves and bundles the browser code.
        </div>
      </div>
    </aside>

    <!-- Main Content Area -->
    <main class="flex-grow max-w-4xl min-w-0">
      <!-- Page Header -->
      <header
        class="border-b border-slate-200 dark:border-slate-800 pb-8 mb-10"
      >
        <h1
          class="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 mb-3"
        >
          Documentation
        </h1>
        <p
          class="text-lg text-slate-600 dark:text-slate-300 leading-relaxed font-normal"
        >
          A guide to building web applications with Boba.
        </p>
      </header>

      <!-- Section 1: Quickstart -->
      <section id="intro" class="mb-14 scroll-mt-24">
        <h2
          class="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-3"
        >
          <span
            class="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 flex items-center justify-center text-sm font-extrabold"
            >1</span
          >
          Getting Started & Scaffolding
        </h2>

        <p
          class="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed mb-6"
        >
          The scaffolding CLI copies a small starter app into a new directory:
          native Web Components, a router and a store, with Vite as the dev
          server and bundler.
        </p>

        <div
          class="rounded-xl bg-slate-900 text-slate-100 p-5 font-mono text-xs sm:text-sm border border-slate-800 shadow-sm mb-6 overflow-x-auto"
        >
          <div class="text-slate-500 mb-2"># Scaffold a new Boba project</div>
          <div class="text-slate-200 mb-3">
            npx github:sholtomaud/boba my-app
          </div>
          <div class="text-slate-500 mb-2">
            # Navigate and install dependencies
          </div>
          <div class="text-slate-200 mb-3">cd my-app && npm install</div>
          <div class="text-slate-500 mb-2"># Start Vite development server</div>
          <div class="text-slate-200">npm start</div>
        </div>

        <div
          class="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/80 border-l-4 border-slate-600 dark:border-slate-400 text-sm text-slate-700 dark:text-slate-300"
        >
          <span class="font-bold text-slate-900 dark:text-slate-100"
            >Note:</span
          >
          In development Vite serves the app with hot reloading and transpiles
          the TypeScript for the browser.
        </div>
      </section>

      <!-- Section 2: Structure -->
      <section id="structure" class="mb-14 scroll-mt-24">
        <h2
          class="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-3"
        >
          <span
            class="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 flex items-center justify-center text-sm font-extrabold"
            >2</span
          >
          Project Architecture & Structure
        </h2>

        <p
          class="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed mb-4"
        >
          Boba maintains a clean, flat architecture where components, routes,
          and core utilities are explicitly organized:
        </p>

        <div
          class="rounded-xl bg-slate-900 text-slate-100 p-5 font-mono text-xs border border-slate-800 shadow-sm overflow-x-auto mb-6"
        >
          <pre class="text-slate-300">
my-app/
├── index.html              # Main entry HTML file
├── package.json            # Node.js dependencies & scripts
├── public/                 # Static files: icons, web manifest, service worker
├── scripts/boba.ts         # Project CLI: generators, manifest, MCP server
├── src/
│   ├── main.ts             # Application bootstrapper & route definitions
│   ├── core/               # Core framework abstractions
│   │   ├── base-component.ts  # Base web component class
│   │   ├── store.ts           # EventTarget-backed state store
│   │   └── router/            # Client-side router engine
│   ├── components/         # Modular Web Components
│   ├── services/           # DOM-free logic (API calls, validation)
│   └── styles/
│       └── global.css      # Tailwind v4 & design tokens
└── e2e/                    # Playwright end-to-end tests
</pre>
        </div>
      </section>

      <!-- Section 3: Web Components -->
      <section id="components" class="mb-14 scroll-mt-24">
        <h2
          class="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-3"
        >
          <span
            class="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 flex items-center justify-center text-sm font-extrabold"
            >3</span
          >
          BaseComponent & Light DOM Styling
        </h2>

        <p
          class="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed mb-6"
        >
          Components inherit from
          <code
            class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-mono text-xs"
            >BaseComponent</code
          >. To allow full integration with Tailwind CSS utility classes, Shadow
          DOM is not used: components render in the light DOM, and
          <code class="font-mono text-xs">:host</code> in their CSS is rewritten
          to the component's tag name. Only selectors that start with
          <code class="font-mono text-xs">:host</code> are scoped; any other
          rule applies to the whole page.
        </p>

        <div
          class="rounded-xl bg-slate-900 text-slate-100 p-5 font-mono text-xs sm:text-sm border border-slate-800 shadow-sm overflow-x-auto mb-6"
        >
          <pre
            class="text-slate-300"
          ><span class="text-slate-400">import</span> { BaseComponent } <span class="text-slate-400">from</span> <span class="text-slate-200">'../../core/base-component.ts'</span>;

<span class="text-slate-400">const</span> html = <span class="text-slate-200">\`&lt;div class="p-4 bg-slate-100 text-slate-900 rounded-lg"&gt;Hello Boba&lt;/div&gt;\`</span>;
<span class="text-slate-400">const</span> css = <span class="text-slate-200">\`:host { display: block; }\`</span>;

<span class="text-slate-400">export class</span> DemoComponent <span class="text-slate-400">extends</span> BaseComponent {
  <span class="text-slate-400">static</span> tagName = <span class="text-slate-200">'demo-component'</span>;
  <span class="text-slate-400">constructor</span>() {
    <span class="text-slate-400">super</span>(html, css);
  }
}

customElements.define(DemoComponent.tagName, DemoComponent);</pre>
        </div>
      </section>

      <!-- Section 4: Routing -->
      <section id="routing" class="mb-14 scroll-mt-24">
        <h2
          class="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-3"
        >
          <span
            class="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 flex items-center justify-center text-sm font-extrabold"
            >4</span
          >
          Smart Client-Side Routing
        </h2>

        <p
          class="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed mb-6"
        >
          The built-in
          <code
            class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-mono text-xs"
            >Router</code
          >
          provides seamless SPA navigation, dynamic route parameters (<code
            class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-mono text-xs"
            >:param</code
          >), and sub-path deployments such as GitHub Pages when the app is
          built with <code class="font-mono text-xs">--base</code>.
        </p>

        <div
          class="rounded-xl bg-slate-900 text-slate-100 p-5 font-mono text-xs sm:text-sm border border-slate-800 shadow-sm overflow-x-auto mb-6"
        >
          <pre
            class="text-slate-300"
          ><span class="text-slate-400">import</span> { Router } <span class="text-slate-400">from</span> <span class="text-slate-200">'./core/router/router.ts'</span>;

<span class="text-slate-400">const</span> router = Router.getInstance();
router.registerRoute({ path: <span class="text-slate-200">'/'</span>, component: <span class="text-slate-200">'home-page'</span> });
router.registerRoute({ path: <span class="text-slate-200">'/docs'</span>, component: <span class="text-slate-200">'docs-page'</span> });
router.registerRoute({ path: <span class="text-slate-200">'/user/:name'</span>, component: <span class="text-slate-200">'user-page'</span> });</pre>
        </div>
      </section>

      <!-- Section 5: State -->
      <section id="state" class="mb-14 scroll-mt-24">
        <h2
          class="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-3"
        >
          <span
            class="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 flex items-center justify-center text-sm font-extrabold"
            >5</span
          >
          State Management
        </h2>

        <p
          class="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed mb-6"
        >
          State management uses native browser
          <code
            class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-mono text-xs"
            >EventTarget</code
          >
          events without standard heavy external state libraries.
        </p>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div
            class="bg-[var(--boba-surface)] p-5 rounded-xl border border-slate-200 dark:border-slate-800"
          >
            <h3
              class="font-bold text-slate-900 dark:text-slate-100 text-base mb-2"
            >
              Create Store
            </h3>
            <code
              class="block text-xs font-mono text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-900/80 p-2 rounded-md mb-3"
              >export const appStore = new Store({ count: 0 });</code
            >
            <p
              class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed"
            >
              Updates state using <code class="font-mono">setState()</code> and
              emits native change events.
            </p>
          </div>

          <div
            class="bg-[var(--boba-surface)] p-5 rounded-xl border border-slate-200 dark:border-slate-800"
          >
            <h3
              class="font-bold text-slate-900 dark:text-slate-100 text-base mb-2"
            >
              Listen in Components
            </h3>
            <code
              class="block text-xs font-mono text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-900/80 p-2 rounded-md mb-3"
              >appStore.addEventListener('change', ...)</code
            >
            <p
              class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed"
            >
              Components subscribe in
              <code class="font-mono">connected()</code>, unsubscribe in
              <code class="font-mono">disconnectedCallback()</code>, and update
              their own DOM on changes.
            </p>
          </div>
        </div>

        <div
          class="bg-[var(--boba-surface)] p-5 rounded-xl border border-slate-200 dark:border-slate-800 mt-4"
        >
          <h3
            class="font-bold text-slate-900 dark:text-slate-100 text-base mb-2"
          >
            Bind Markup to a Store
          </h3>
          <code
            class="block text-xs font-mono text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-900/80 p-2 rounded-md mb-3"
            >&lt;p data-bind="count"&gt;&lt;/p&gt;<br />init() {
            this.bind(appStore); }</code
          >
          <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            <code class="font-mono">data-bind</code> names the value an element
            shows, so there is nothing to update by hand.
            <code class="font-mono">bind()</code> subscribes and unsubscribes
            with the component. Attributes and form fields can be bound too:
            <code class="font-mono">data-bind="disabled:isEmpty"</code>.
          </p>
        </div>

        <div
          class="bg-[var(--boba-surface)] p-5 rounded-xl border border-slate-200 dark:border-slate-800 mt-4"
        >
          <h3
            class="font-bold text-slate-900 dark:text-slate-100 text-base mb-2"
          >
            Keep and Sync Data Offline
          </h3>
          <code
            class="block text-xs font-mono text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-900/80 p-2 rounded-md mb-3"
            >npm run boba -- add sync</code
          >
          <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Copies in an optional <code class="font-mono">SyncedStore</code>: a
            store that is kept in IndexedDB and sends changes made offline to
            your server when the connection returns. See
            <a
              class="underline"
              href="https://github.com/sholtomaud/boba#sync-offline-data"
              >the README</a
            >
            for what the server needs.
          </p>
        </div>
      </section>

      <!-- Section 6: Deployment -->
      <section id="deployment" class="mb-14 scroll-mt-24">
        <h2
          class="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-3"
        >
          <span
            class="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 flex items-center justify-center text-sm font-extrabold"
            >6</span
          >
          Production Build & Deployment
        </h2>

        <p
          class="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed mb-6"
        >
          To generate static production assets suitable for GitHub Pages,
          Netlify, or Vercel, run the production build script:
        </p>

        <div
          class="rounded-xl bg-slate-900 text-slate-100 p-5 font-mono text-xs sm:text-sm border border-slate-800 shadow-sm mb-6 overflow-x-auto"
        >
          <div class="text-slate-500 mb-2"># Build static dist bundle</div>
          <div class="text-slate-200 mb-3">npm run build</div>
          <div class="text-slate-500 mb-2"># Preview static build locally</div>
          <div class="text-slate-200">npm run preview</div>
        </div>
      </section>

      <!-- Footer -->
      <footer
        class="pt-8 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 text-center"
      >
        &copy; Boba Framework. Distributed under the MIT License.
      </footer>
    </main>
  </div>
</div>
`,n=`:host {
  display: block;
}
`,r=class extends e{static tagName=`docs-page`;constructor(){super(t,n)}};customElements.get(r.tagName)||customElements.define(r.tagName,r);export{r as DocsPageComponent};