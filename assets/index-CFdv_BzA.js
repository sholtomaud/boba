var e=Object.defineProperty,t=(t,n)=>{let r=Object.setPrototypeOf({},null);for(var i in t)e(r,i,{get:t[i],enumerable:!0});return n&1||e(r,Symbol.toStringTag,{value:`Module`}),n&2?r:Object.preventExtensions(r)};(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var n=(e,t,n)=>{let r=t.lastIndexOf(`?`),i=e[r===-1||r<t.lastIndexOf(`/`)?t:t.slice(0,r)];return i?typeof i==`function`?i():Promise.resolve(i):new Promise((e,r)=>{(typeof queueMicrotask==`function`?queueMicrotask:setTimeout)(r.bind(null,Error(`Unknown variable dynamic import: `+t+(t.split(`/`).length===n?``:`. Note that variables only represent file names one level deep.`))))})},r=`modulepreload`,i=function(e){return`/boba/`+e},a={},o={},s=function(e){return e.pathname.endsWith(`.css`)},c=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},l=function(e,t,n){let l=Promise.resolve();if(t&&t.length>0){let e,u=document.querySelector(`meta[property=csp-nonce]`),d=u?.nonce||u?.getAttribute(`nonce`);l=function(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}(t.map(t=>{var l;t=i(t,n);let u=(l=t,import.meta.resolve?new URL(import.meta.resolve(l)):new URL(l,import.meta.url)),f=s(u);return c(a,u.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=f?e.styles:e.all,n=f?o[u.href]:void 0;if(!n&&t.has(u.href))return;let i=document.createElement(`link`);if(i.rel=f?`stylesheet`:r,f||(i.as=`script`),i.crossOrigin=``,i.href=u.href,d&&i.setAttribute(`nonce`,d),n&&delete o[u.href],n?.isConnected?n.replaceWith(i):document.head.appendChild(i),f)return new Promise((e,t)=>{let n=r=>{i.removeEventListener(`load`,n),i.removeEventListener(`error`,n),r.type===`error`?(o[u.href]=i,t(Error(`Unable to preload CSS for ${u}`))):e(r)};i.addEventListener(`load`,n),i.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function u(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return l.then(t=>{for(let e of t||[])e.status===`rejected`&&u(e.reason);return e().catch(u)})};function u(e){try{return decodeURIComponent(e)}catch{return e}}var d=class e extends EventTarget{static instance;routes=[];currentPath=``;notFound;#e=0;#t=0;constructor(){super(),window.addEventListener(`popstate`,()=>{this.getAppPath()!==this.currentPath&&this.handleRoute()}),document.addEventListener(`click`,e=>this.handleLinkClick(e))}static getInstance(){return e.instance||=new e,e.instance}get baseUrl(){let e=new URL(document.baseURI).pathname;return e.endsWith(`/`)?e:e+`/`}getAppPath(){let{pathname:e,search:t}=window.location,n=this.baseUrl;return(e.startsWith(n)?e.slice(n.length-1):e)+t}registerRoute(e){let t=e.path.startsWith(`/`)?e.path:`/`+e.path,n=[],r=t.replace(/:([^/]+)/g,(e,t)=>(n.push(t),`([^\\/]+)`));this.routes.push({...e,path:t,regex:RegExp(`^${r}$`),paramNames:n})}start(){return this.handleRoute()}navigate(e){return this.go(e.startsWith(`/`)?e:`/`+e,!0)}handleRoute(){return this.go(this.getAppPath(),!1)}async go(e,t){let n=++this.#e,[r,i]=e.split(/#(.*)/s);if(t&&i&&r===this.currentPath){window.location.hash=`#`+i;return}let[a,o=``]=r.split(`?`),s=Object.fromEntries(new URLSearchParams(o)),c=a,l=this.findRoute(c);!l&&c.endsWith(`/`)&&(l=this.findRoute(c.slice(0,-1)))&&(c=c.slice(0,-1));let u={path:c,params:l?.params??{},query:s},d=e=>this.baseUrl+e.slice(1),f=await l?.route.beforeEnter?.(u);if(n!==this.#e)return;if(f===!1){this.currentPath&&this.getAppPath()!==this.currentPath&&window.history.pushState({},``,d(this.currentPath));return}if(typeof f==`string`)return this.navigate(f);let{location:p}=window;t&&p.pathname+p.search+p.hash!==d(e)&&window.history.pushState({},``,d(e));let m=!this.currentPath;this.currentPath=r,this.#t=n,l?await this.loadComponent(l.route.component,l.params,s):await this.show404(),n===this.#t&&((t||m)&&this.scrollToHash(t),this.dispatchEvent(new CustomEvent(`navigate`,{detail:u})))}scrollToHash(e){let t=u(window.location.hash.slice(1)),n=t?document.getElementById(t):null;n?n.scrollIntoView():e&&document.scrollingElement?.scrollTo(0,0)}findRoute(e){for(let t of this.routes){let n=e.match(t.regex);if(n){let e={};return t.paramNames.forEach((t,r)=>{e[t]=u(n[r+1])}),{route:t,params:e}}}return null}async loadComponent(e,t={},n={}){let r=this.#t;try{await this.render(e,t,n)}catch(t){if(r!==this.#t)return;console.error(`Failed to load component: ${e}`,t),await this.show404()}}async show404(){let e=this.#t;try{if(this.notFound)return await this.render(this.notFound)}catch(t){if(console.error(`Failed to load component: ${this.notFound}`,t),e!==this.#t)return}let t=document.querySelector(`#router-outlet`);t&&(t.innerHTML=`<h1>404 - Page Not Found</h1>`)}async render(e,t={},r={}){let i=document.querySelector(`#router-outlet`);if(!i)return;if(!customElements.get(e)){let t=this.#t;if(await n(Object.assign({"../../components/about-page/about-page.ts":()=>l(()=>import(`./about-page-6znu4dXm.js`),[]),"../../components/docs-page/docs-page.ts":()=>l(()=>import(`./docs-page-BV3c20Uw.js`),[]),"../../components/home-page/home-page.ts":()=>l(()=>import(`./home-page-BWoPj3sn.js`),[]),"../../components/nav-page/nav-page.ts":()=>l(()=>Promise.resolve().then(()=>b),void 0),"../../components/not-found-page/not-found-page.ts":()=>l(()=>import(`./not-found-page-Di97zImi.js`),[]),"../../components/todo-page/todo-page.ts":()=>l(()=>import(`./todo-page-DdpZ-8Rd.js`),[]),"../../components/user-page/user-page.ts":()=>l(()=>import(`./user-page-C2hNawAF.js`),[]),"../../components/users-page/users-page.ts":()=>l(()=>import(`./users-page-g72HOh-0.js`),[])}),`../../components/${e}/${e}.ts`,5),t!==this.#t)return}let a=document.createElement(e);Object.assign(a,t),a.params=t,a.query=r,i.replaceChildren(a)}handleLinkClick(e){if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;let t=e.target.closest(`a[href]`);if(!t||t.hasAttribute(`target`)||t.hasAttribute(`download`))return;let n=t.getAttribute(`href`);n.startsWith(`#`)?(e.preventDefault(),window.location.hash=n):n.startsWith(`/`)&&!n.startsWith(`//`)&&(e.preventDefault(),this.navigate(n))}},f=[`value`,`checked`,`selected`,`indeterminate`];function p(e){return e.split(/\s+/).filter(Boolean).map(e=>{let t=e.lastIndexOf(`:`);return t===-1?{target:`text`,key:e}:{target:e.slice(0,t),key:e.slice(t+1)}})}function m(e,t){for(let n of e){let e=p(n.getAttribute(`data-bind`)??``);for(let{target:r,key:i}of e)Object.hasOwn(t,i)&&g(n,r,t[i])}}function h(e,t){let n=document.importNode(e.content,!0),r=n.querySelectorAll(`[data-bind]`);return m(r,t),r.forEach(e=>e.removeAttribute(`data-bind`)),n}function g(e,t,n){let r=e.localName.includes(`-`);if(t===`text`){let t=String(n??``);e.textContent!==t&&(e.textContent=t)}else r&&t in e?Object.assign(e,{[t]:n}):f.includes(t)&&t in e?Object.assign(e,{[t]:n??``}):n==null||n===!1&&!t.startsWith(`aria-`)?e.removeAttribute(t):e.setAttribute(t,String(n))}var _=class e extends HTMLElement{template;constructor(e,t){super();let n=this.tagName.toLowerCase(),r=t.replace(/:host/g,n);this.template=document.createElement(`template`),this.template.innerHTML=`<style>${r}</style>${e}`}#e=!1;#t=[];connectedCallback(){this.#e?this.#t.forEach(e=>this.#n(e)):(this.#e=!0,this.replaceChildren(this.template.content.cloneNode(!0)),this.init()),this.connected()}disconnectedCallback(){for(let{store:e,update:t}of this.#t)e.removeEventListener(`change`,t)}init(){}connected(){}bind(e,t=e=>e){let n=()=>{this.isConnected?m(this.#r(),t(e.getState())):e.removeEventListener(`change`,n)},r={store:e,update:n};this.#t.push(r),this.isConnected&&this.#n(r)}#n({store:e,update:t}){e.addEventListener(`change`,t),t()}#r(){return[...this.querySelectorAll(`[data-bind]`)].filter(t=>{let n=t.parentElement;for(;n&&!(n instanceof e);)n=n.parentElement;return n===this})}delegate(e,t,n){this.addEventListener(e,e=>{if(!(e.target instanceof Element))return;let r=e.target.closest(t);r&&this.contains(r)&&n.call(this,e,r)})}},v=`<header
  class="sticky top-0 z-50 backdrop-blur-md bg-[var(--boba-nav-bg)] border-b border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 transition-colors duration-200"
>
  <div
    class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between"
  >
    <!-- Left Section: Logo & Primary Nav -->
    <div class="flex items-center space-x-8">
      <a href="/" class="flex items-center space-x-2.5 group">
        <div
          class="w-8 h-8 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 flex items-center justify-center p-1.5 font-bold shadow-sm transition-colors"
        >
          <svg class="w-full h-full" viewBox="0 0 24 24" fill="none">
            <path
              d="M15 2.5L12 8"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
            />
            <rect
              x="4.5"
              y="8"
              width="15"
              height="2.2"
              rx="1.1"
              fill="currentColor"
            />
            <path
              d="M6 10.2L7.38 19.16C7.57 20.78 8.94 22 10.58 22H13.42C15.06 22 16.43 20.78 16.62 19.16L18 10.2"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <circle cx="9.3" cy="18.3" r="1.3" fill="currentColor" />
            <circle cx="12" cy="18.8" r="1.3" fill="currentColor" />
            <circle cx="14.7" cy="18.3" r="1.3" fill="currentColor" />
            <circle cx="10.6" cy="15.7" r="1.3" fill="currentColor" />
            <circle cx="13.4" cy="15.7" r="1.3" fill="currentColor" />
          </svg>
        </div>
        <div class="flex items-center gap-2">
          <span
            class="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 font-sans"
            >Boba</span
          >
        </div>
      </a>

      <nav
        data-nav
        class="hidden md:flex items-center space-x-1 text-sm font-medium"
      >
        <a
          href="/docs"
          class="px-3 py-2 rounded-md text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
          >Docs</a
        >
        <a
          href="/about"
          class="px-3 py-2 rounded-md text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
          >About</a
        >
        <a
          href="/todo"
          class="px-3 py-2 rounded-md text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
          >To-Do</a
        >
        <a
          href="/users"
          class="px-3 py-2 rounded-md text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
          >Users</a
        >
      </nav>
    </div>

    <!-- Right Section: GitHub Link -->
    <div class="flex items-center space-x-3 sm:space-x-4">
      <!-- GitHub Link -->
      <a
        href="https://github.com/sholtomaud/boba"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:hover:bg-slate-200 dark:text-slate-900 border border-slate-800 dark:border-slate-200 transition-colors shadow-sm"
        title="View Source Code on GitHub"
      >
        <svg
          class="w-4 h-4 fill-current"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            fill-rule="evenodd"
            d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
            clip-rule="evenodd"
          ></path>
        </svg>
        <span>GitHub</span>
      </a>
    </div>
  </div>

  <!-- Mobile Navigation Bar Links -->
  <div
    data-nav
    class="md:hidden border-t border-slate-200 dark:border-slate-800 px-4 py-2 flex items-center justify-around text-xs font-medium bg-slate-50/50 dark:bg-slate-900/50"
  >
    <a
      href="/docs"
      class="px-2 py-1 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100"
      >Docs</a
    >
    <a
      href="/about"
      class="px-2 py-1 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100"
      >About</a
    >
    <a
      href="/todo"
      class="px-2 py-1 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100"
      >To-Do</a
    >
    <a
      href="/users"
      class="px-2 py-1 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100"
      >Users</a
    >
  </div>
</header>
`,y=`:host {
  display: block;
}
:host a[aria-current='page'] {
  color: var(--boba-text);
  font-weight: 600;
}
`,b=t({NavComponent:()=>x}),x=class extends _{static tagName=`app-nav`;constructor(){super(v,y)}#e=e=>{let{path:t}=e.detail;this.querySelectorAll(`[data-nav] a`).forEach(e=>{e.getAttribute(`href`)===t?e.setAttribute(`aria-current`,`page`):e.removeAttribute(`aria-current`)})};connected(){d.getInstance().addEventListener(`navigate`,this.#e)}disconnectedCallback(){d.getInstance().removeEventListener(`navigate`,this.#e)}};customElements.get(x.tagName)||customElements.define(x.tagName,x);var S=d.getInstance();if(S.notFound=`not-found-page`,S.registerRoute({path:`/`,component:`home-page`}),S.registerRoute({path:`/todo`,component:`todo-page`}),S.registerRoute({path:`/users`,component:`users-page`}),S.registerRoute({path:`/user/:name`,component:`user-page`}),S.registerRoute({path:`/docs`,component:`docs-page`}),S.registerRoute({path:`/about`,component:`about-page`}),S.start(),`serviceWorker`in navigator){let e=!navigator.serviceWorker.controller;navigator.serviceWorker.register(`sw.js`),navigator.serviceWorker.ready.then(({active:t})=>{if(e){let e=performance.getEntriesByType(`resource`);t?.postMessage(e.map(e=>e.name))}})}export{h as n,_ as t};