/** Values of the `:name` segments of the matched route, keyed by name. */
                                                 
/** The parsed query string of the current URL. */
                                                

/** Where a navigation is going. Passed to guards and `navigate` listeners. */
                                
                                                                         
               
                      
                    
 

/**
 * Runs before a route's component is shown. Return `false` to cancel the
 * navigation, a path to redirect to it, or nothing to continue. May be async.
 */
                          
                   
                                                                

                                  
                                                                               
               
     
                                                                           
                                                      
     
                    
                           
 

                                                   
                
                       
 

                      
                         
                      
 

/** Percent-decodes `text`, or returns it as written if it is malformed. */
function decode(text        )         {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}

                                                                                

/**
 * A small History API router. It renders the component of the matching route
 * into `#router-outlet`, and handles clicks on in-app links for the whole
 * page so components don't have to.
 *
 * Dispatches a `navigate` CustomEvent (detail: {@link RouteLocation}) after
 * every completed navigation, including ones that end on the not-found view.
 *
 * @example
 * const router = Router.getInstance();
 * router.notFound = 'not-found-page';
 * router.registerRoute({ path: '/user/:id', component: 'user-page' });
 * router.addEventListener('navigate', (e) => console.log(e.detail.path));
 * router.start();
 */
export class Router extends EventTarget {
  static instance                    ;
  routes                    = [];
  /** App path (with query string) of the route currently shown. */
  currentPath = '';
  /**
   * Tag name of a component to show when no route matches or a route's
   * component fails to load. It is resolved like a route component. When
   * unset, a plain "404" heading is shown.
   */
  notFound                    ;
  /** Counts navigations asked for: a newer one drops those still in a guard. */
  #requested = 0;
  /** The navigation whose page is shown or loading; older ones don't render. */
  #current = 0;

  constructor() {
    super();
    window.addEventListener('popstate', () => {
      // In-page anchors (#section) also fire popstate; the view is unchanged.
      if (this.getAppPath() !== this.currentPath) this.handleRoute();
    });
    document.addEventListener('click', (event) => this.handleLinkClick(event));
  }

  /** The shared router. Components use this to navigate. */
  static getInstance()         {
    if (!Router.instance) {
      Router.instance = new Router();
    }
    return Router.instance;
  }

  /**
   * The path the app is served from, with a trailing slash: `/`, or e.g.
   * `/my-repo/` for a build made with `npm run build -- --base /my-repo/`. It is
   * read from the page's `<base href>`, which index.html sets at build time.
   */
  get baseUrl()         {
    const base = new URL(document.baseURI).pathname;
    return base.endsWith('/') ? base : base + '/';
  }

  /** The current URL as an app path: base URL removed, query string kept. */
  getAppPath()         {
    const { pathname, search } = window.location;
    const base = this.baseUrl;
    const path = pathname.startsWith(base)
      ? pathname.slice(base.length - 1)
      : pathname;
    return path + search;
  }

  /** Adds a route. Routes are matched in registration order. */
  registerRoute(route                 )       {
    const path = route.path.startsWith('/') ? route.path : '/' + route.path;

    // '/user/:id' becomes /^\/user\/([^\/]+)$/ with paramNames ['id'].
    const paramNames           = [];
    const regexSource = path.replace(/:([^/]+)/g, (_, name        ) => {
      paramNames.push(name);
      return '([^\\/]+)';
    });

    this.routes.push({
      ...route,
      path,
      regex: new RegExp(`^${regexSource}$`),
      paramNames,
    });
  }

  /** Renders the route for the current URL. Call once after registering routes. */
  start()                {
    return this.handleRoute();
  }

  /**
   * Goes to an app path, adding a history entry.
   * The page opens at the top, or at the element named by a `#hash`.
   * @param appPath Path relative to the app, e.g. `/todo` or `/search?q=tea`.
   */
  navigate(appPath        )                {
    return this.go(appPath.startsWith('/') ? appPath : '/' + appPath, true);
  }

  /** Renders the route for the current URL, e.g. after back/forward. */
  handleRoute()                {
    return this.go(this.getAppPath(), false);
  }

  /** Matches an app path, runs the route's guard and renders the result. */
          async go(target        , push         )                {
    const navigation = ++this.#requested;
    const [appPath, hash] = target.split(/#(.*)/s);
    if (push && hash && appPath === this.currentPath) {
      // Already on this page: only move to the element, as the browser would.
      window.location.hash = '#' + hash;
      return;
    }

    const [pathname, queryString = ''] = appPath.split('?');
    const query = Object.fromEntries(new URLSearchParams(queryString));
    let path = pathname;
    let match = this.findRoute(path);
    if (!match && path.endsWith('/')) {
      // `/todo/` is `/todo`, unless a route is registered with the slash.
      match = this.findRoute(path.slice(0, -1));
      if (match) path = path.slice(0, -1);
    }
    const to                = { path, params: match?.params ?? {}, query };
    const url = (appUrl        ) => this.baseUrl + appUrl.slice(1);

    const guardResult = await match?.route.beforeEnter?.(to);
    if (navigation !== this.#requested) return;
    if (guardResult === false) {
      // Back/forward already changed the URL; point it at the page still shown.
      if (this.currentPath && this.getAppPath() !== this.currentPath) {
        window.history.pushState({}, '', url(this.currentPath));
      }
      return;
    }
    if (typeof guardResult === 'string') {
      return this.navigate(guardResult);
    }

    const { location } = window;
    if (
      push &&
      location.pathname + location.search + location.hash !== url(target)
    ) {
      window.history.pushState({}, '', url(target));
    }
    const firstPage = !this.currentPath;
    this.currentPath = appPath;
    this.#current = navigation;
    if (match) {
      await this.loadComponent(match.route.component, match.params, query);
    } else {
      await this.show404();
    }
    if (navigation !== this.#current) return;
    // Back/forward positions are the browser's to restore.
    if (push || firstPage) this.scrollToHash(push);
    this.dispatchEvent(new CustomEvent('navigate', { detail: to }));
  }

  /** Scrolls to the element the URL's hash names, or else to the top. */
          scrollToHash(elseTop         )       {
    const id = decode(window.location.hash.slice(1));
    const element = id ? document.getElementById(id) : null;
    if (element) element.scrollIntoView();
    else if (elseTop) document.scrollingElement?.scrollTo(0, 0);
  }

  /** Finds the first registered route matching an app path (no query string). */
  findRoute(path        )                    {
    for (const route of this.routes) {
      const match = path.match(route.regex);
      if (match) {
        const params              = {};
        route.paramNames.forEach((name, index) => {
          params[name] = decode(match[index + 1]);
        });
        return { route, params };
      }
    }
    return null;
  }

  /**
   * Creates the component and puts it in the outlet. Route params are set as
   * properties on the element (so `/user/:name` sets `element.name`) and are
   * also available, with the query, as `element.params` / `element.query`.
   * Shows the not-found view if the component cannot be loaded.
   */
  async loadComponent(
    tagName        ,
    params              = {},
    query             = {}
  )                {
    const navigation = this.#current;
    try {
      await this.render(tagName, params, query);
    } catch (error) {
      if (navigation !== this.#current) return;
      console.error(`Failed to load component: ${tagName}`, error);
      await this.show404();
    }
  }

  /** Shows the {@link notFound} component, or a plain heading without one. */
  async show404()                {
    const navigation = this.#current;
    try {
      if (this.notFound) return await this.render(this.notFound);
    } catch (error) {
      console.error(`Failed to load component: ${this.notFound}`, error);
      if (navigation !== this.#current) return;
    }
    const outlet = document.querySelector('#router-outlet');
    if (outlet) outlet.innerHTML = '<h1>404 - Page Not Found</h1>';
  }

          async render(
    tagName        ,
    params              = {},
    query             = {}
  )                {
    const outlet = document.querySelector('#router-outlet');
    if (!outlet) return;

    if (!customElements.get(tagName)) {
      const navigation = this.#current;
      await import(`../../components/${tagName}/${tagName}.js`);
      // Another page was opened while this one was loading.
      if (navigation !== this.#current) return;
    }
    const element                = document.createElement(tagName);
    Object.assign(element, params);
    element.params = params;
    element.query = query;
    outlet.replaceChildren(element);
  }

  /**
   * Turns clicks on in-app links (`<a href="/docs">`) into navigations.
   * Links with a `target` or `download` attribute, external links and
   * modified clicks (new tab, etc.) are left to the browser.
   */
          handleLinkClick(event            )       {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    const link = (event.target           ).closest('a[href]');
    if (!link || link.hasAttribute('target') || link.hasAttribute('download')) {
      return;
    }
    const href = link.getAttribute('href') ;
    if (href.startsWith('#')) {
      // The page's <base> would send this to the app root; stay on this URL.
      event.preventDefault();
      window.location.hash = href;
    } else if (href.startsWith('/') && !href.startsWith('//')) {
      event.preventDefault();
      this.navigate(href);
    }
  }
}
