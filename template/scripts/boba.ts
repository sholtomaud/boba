// The project's own CLI: scaffolds code that follows the app's conventions and
// describes the project to tools. No dependencies; Node runs it as-is.
//
//   npm run boba -- generate component <tag-name>
//   npm run boba -- generate service <name>
//   npm run boba -- add route <path> <tag-name>
//   npm run boba -- add <extension>
//   npm run boba -- manifest     Print the project's components, services and routes as JSON
//   npm run boba -- mcp          Serve the commands above to AI assistants (Model Context Protocol, stdio)
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';

const pascalCase = (name: string) =>
  name.replace(/(^|-)(\w)/g, (_, _dash, letter: string) =>
    letter.toUpperCase()
  );

function write(root: string, file: string, content: string): string {
  const target = path.join(root, file);
  if (fs.existsSync(target)) throw new Error(`${file} already exists`);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content);
  return file;
}

/** Creates `src/components/<name>/<name>.{ts,html,css}`. Returns the files. */
export function generateComponent(root: string, name: string): string[] {
  // Custom element names must be lowercase and contain a hyphen.
  if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)+$/.test(name)) {
    throw new Error(`"${name}" is not a valid tag name; use e.g. user-card`);
  }
  const dir = `src/components/${name}`;
  const className = `${pascalCase(name)}Component`;
  return [
    write(
      root,
      `${dir}/${name}.ts`,
      `import { BaseComponent } from '../../core/base-component.ts';
import template from './${name}.html' with { type: 'text' };
import style from './${name}.css' with { type: 'text' };

export class ${className} extends BaseComponent {
  static tagName = '${name}';

  constructor() {
    super(template, style);
  }

  init() {}
}

if (!customElements.get(${className}.tagName)) {
  customElements.define(${className}.tagName, ${className});
}
`
    ),
    write(root, `${dir}/${name}.html`, `<h1>${name}</h1>\n`),
    write(root, `${dir}/${name}.css`, `:scope {\n  display: block;\n}\n`),
  ];
}

/** Creates `src/services/<name>.ts` and its unit test. Returns the files. */
export function generateService(root: string, name: string): string[] {
  if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(name)) {
    throw new Error(`"${name}" is not a valid name; use e.g. cart-service`);
  }
  const pascal = pascalCase(name);
  const fn = pascal[0].toLowerCase() + pascal.slice(1);
  return [
    write(
      root,
      `src/services/${name}.ts`,
      `// Keep services free of DOM access so they can be tested with \`node --test\`.
export function ${fn}(): string {
  return '${name}';
}
`
    ),
    write(
      root,
      `src/services/${name}.test.ts`,
      `import { test } from 'node:test';
import assert from 'node:assert';
import { ${fn} } from './${name}.ts';

test('${name}', () => {
  assert.strictEqual(${fn}(), '${name}');
});
`
    ),
  ];
}

// The parts of a source file that matter for finding where a call ends:
// comments, strings and regular expressions (whose brackets don't count),
// the start of a route registration, and brackets.
const TOKEN = new RegExp(
  [
    /\/\/.*|\/\*[\s\S]*?\*\//,
    /'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`/,
    /(?<=(?:[(,=:[!&|?{};>]|\breturn)\s*)\/(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\n[])+\//,
    /router\.registerRoute(?=\()/,
    /[()[\]{}]/,
  ]
    .map((part) => part.source)
    .join('|'),
  'g'
);

interface Route {
  path: string;
  component: string;
  /** Offset in main.ts just after the call. */
  end: number;
}

/** Finds the `router.registerRoute({ … })` calls, whatever their guards hold. */
function findRoutes(main: string): Route[] {
  const routes: Route[] = [];
  let inCall = false;
  let depth = 0;
  let last = 0;
  // The route object's own source, without comments or nested brackets, so
  // that a `path:` inside a guard is not mistaken for the route's.
  let own = '';
  const property = (name: string) =>
    own.match(new RegExp(`(?:^|,)\\s*${name}:\\s*(['"\`])(.+?)\\1`))?.[2];

  for (const { 0: token, index } of main.matchAll(TOKEN)) {
    if (inCall && depth === 2) {
      own += main.slice(last, index);
      if (/^['"`]/.test(token)) own += token;
    }
    last = index + token.length;

    if (token === 'router.registerRoute' && !inCall) {
      inCall = true;
      own = '';
    } else if (inCall && /^[([{]$/.test(token)) {
      depth++;
    } else if (inCall && /^[)\]}]$/.test(token) && --depth === 0) {
      inCall = false;
      const routePath = property('path');
      const component = property('component');
      if (routePath && component) {
        const end = main[last] === ';' ? last + 1 : last;
        routes.push({ path: routePath, component, end });
      }
    }
  }
  return routes;
}

function readRoutes(root: string) {
  const main = fs.readFileSync(path.join(root, 'src/main.ts'), 'utf8');
  return { main, routes: findRoutes(main) };
}

/** Registers a route for an existing component in `src/main.ts`. */
export function addRoute(
  root: string,
  routePath: string,
  component: string
): string {
  if (!routePath.startsWith('/')) throw new Error('A route starts with "/"');
  if (!fs.existsSync(path.join(root, 'src/components', component))) {
    throw new Error(`No component "${component}" in src/components`);
  }
  const { main, routes } = readRoutes(root);
  if (routes.some((route) => route.path === routePath)) {
    throw new Error(`Route ${routePath} is already registered`);
  }
  const last = routes.at(-1);
  if (!last) throw new Error('No router.registerRoute(…) call in src/main.ts');

  const line = `\nrouter.registerRoute({ path: '${routePath}', component: '${component}' });`;
  fs.writeFileSync(
    path.join(root, 'src/main.ts'),
    main.slice(0, last.end) + line + main.slice(last.end)
  );
  return `${routePath} -> ${component}`;
}

/** Where `add <extension>` copies from: the current files in Boba's repository. */
const EXTENSIONS =
  'https://raw.githubusercontent.com/sholtomaud/boba/main/extensions';

/**
 * Copies an extension's files into the app, where they are the app's own code
 * from then on. Its `extension.json` lists them. `from` is the URL or directory
 * that holds the extensions. Writes either every file or, if one can't be
 * fetched or already exists, none. Returns the files.
 */
export async function addExtension(
  root: string,
  name: string,
  from: string = EXTENSIONS
): Promise<string[]> {
  if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(name)) {
    throw new Error(`"${name}" is not a valid extension name`);
  }
  const read = async (file: string): Promise<string> => {
    const source = `${from}/${name}/${file}`;
    if (!/^https?:/.test(from)) return fs.readFileSync(source, 'utf8');
    const response = await fetch(source);
    if (!response.ok) throw new Error(`${source}: HTTP ${response.status}`);
    return response.text();
  };

  const { files } = JSON.parse(await read('extension.json')) as {
    files: string[];
  };
  for (const file of files) {
    const relative = path.relative(root, path.resolve(root, file));
    if (path.isAbsolute(relative) || relative.split(path.sep)[0] === '..') {
      throw new Error(`${file} is outside the app`);
    }
    if (fs.existsSync(path.join(root, file))) {
      throw new Error(`${file} already exists`);
    }
  }
  const contents = await Promise.all(files.map(read));
  return files.map((file, i) => write(root, file, contents[i]));
}

/** Describes the project, read from the source so it can't go stale. */
export function manifest(root: string) {
  const list = (dir: string) =>
    fs.existsSync(path.join(root, dir))
      ? fs.readdirSync(path.join(root, dir))
      : [];
  const { name, version } = JSON.parse(
    fs.readFileSync(path.join(root, 'package.json'), 'utf8')
  );
  return {
    name,
    version,
    components: list('src/components').map((tag) => ({
      tag,
      path: `src/components/${tag}/${tag}.ts`,
    })),
    services: list('src/services')
      .filter((file) => file.endsWith('.ts') && !file.endsWith('.test.ts'))
      .map((file) => `src/services/${file}`),
    routes: readRoutes(root).routes.map(({ path, component }) => ({
      path,
      component,
    })),
  };
}

type Args = Record<string, string>;
const text = { type: 'string' };

/** The same operations, described for MCP clients. */
const tools = [
  {
    name: 'project_manifest',
    description: 'List the components, services and routes of this Boba app.',
    inputSchema: { type: 'object', properties: {} },
    run: (root: string) => JSON.stringify(manifest(root), null, 2),
  },
  {
    name: 'generate_component',
    description:
      'Scaffold a web component (.ts, .html, .css) in src/components.',
    inputSchema: {
      type: 'object',
      properties: {
        name: { ...text, description: 'Tag name, e.g. user-card' },
      },
      required: ['name'],
    },
    run: (root: string, args: Args) =>
      generateComponent(root, args.name).join('\n'),
  },
  {
    name: 'generate_service',
    description: 'Scaffold a service and its unit test in src/services.',
    inputSchema: {
      type: 'object',
      properties: { name: { ...text, description: 'e.g. cart-service' } },
      required: ['name'],
    },
    run: (root: string, args: Args) =>
      generateService(root, args.name).join('\n'),
  },
  {
    name: 'add_route',
    description: 'Register a route for an existing component in src/main.ts.',
    inputSchema: {
      type: 'object',
      properties: {
        path: { ...text, description: 'e.g. /cart or /user/:id' },
        component: { ...text, description: 'Tag name of the component' },
      },
      required: ['path', 'component'],
    },
    run: (root: string, args: Args) =>
      addRoute(root, args.path, args.component),
  },
];

interface RpcRequest {
  id?: number | string;
  method: string;
  params?: {
    protocolVersion?: string;
    name?: string;
    arguments?: Args;
  };
}

/** Answers one MCP (JSON-RPC 2.0) request; `undefined` for notifications. */
export function handleMcp(root: string, request: RpcRequest) {
  const { id, method, params = {} } = request;
  if (id === undefined) return undefined;
  const reply = (result: object) => ({ jsonrpc: '2.0', id, result });

  switch (method) {
    case 'initialize':
      return reply({
        protocolVersion: params.protocolVersion ?? '2025-06-18',
        capabilities: { tools: {} },
        serverInfo: { name: 'boba', version: manifest(root).version },
      });
    case 'ping':
      return reply({});
    case 'tools/list':
      return reply({
        tools: tools.map(({ name, description, inputSchema }) => ({
          name,
          description,
          inputSchema,
        })),
      });
    case 'tools/call': {
      const result = (output: string, isError = false) =>
        reply({ content: [{ type: 'text', text: output }], isError });
      const tool = tools.find((candidate) => candidate.name === params.name);
      if (!tool) return result(`Unknown tool: ${params.name}`, true);
      try {
        return result(tool.run(root, params.arguments ?? {}));
      } catch (error) {
        return result((error as Error).message, true);
      }
    }
    default:
      return {
        jsonrpc: '2.0',
        id,
        error: { code: -32601, message: `Method not found: ${method}` },
      };
  }
}

async function serveMcp(root: string) {
  // The stdio transport: one JSON message per line, in and out.
  for await (const line of readline.createInterface({ input: process.stdin })) {
    if (!line.trim()) continue;
    const response = handleMcp(root, JSON.parse(line));
    if (response) process.stdout.write(JSON.stringify(response) + '\n');
  }
}

const USAGE = `Usage: npm run boba -- <command>

  generate component <tag-name>   Scaffold src/components/<tag-name>/
  generate service <name>         Scaffold src/services/<name>.ts and its test
  add route <path> <tag-name>     Register a route in src/main.ts
  add <extension>                 Copy an optional feature into the app, e.g. sync
                                  (--from <url or directory> to copy it from elsewhere)
  manifest                        Print components, services and routes as JSON
  mcp                             Serve these commands over the Model Context Protocol`;

export async function main(root: string, args: string[]): Promise<void> {
  const [command, kind, ...rest] = args;
  const done = (files: string[]) =>
    console.log(`Created\n  ${files.join('\n  ')}`);

  if (command === 'generate' && kind === 'component' && rest[0]) {
    done(generateComponent(root, rest[0]));
  } else if (command === 'generate' && kind === 'service' && rest[0]) {
    done(generateService(root, rest[0]));
  } else if (command === 'add' && kind === 'route' && rest[1]) {
    console.log(`Added route ${addRoute(root, rest[0], rest[1])}`);
  } else if (command === 'add' && kind && kind !== 'route' && !rest[0]) {
    done(await addExtension(root, kind));
  } else if (command === 'add' && kind && rest[0] === '--from' && rest[1]) {
    done(await addExtension(root, kind, rest[1]));
  } else if (command === 'manifest') {
    console.log(JSON.stringify(manifest(root), null, 2));
  } else if (command === 'mcp') {
    await serveMcp(root);
  } else {
    console.log(USAGE);
    if (command) process.exitCode = 1;
  }
}

if (import.meta.main) {
  main(process.cwd(), process.argv.slice(2)).catch((error: Error) => {
    console.error(`Error: ${error.message}`);
    process.exitCode = 1;
  });
}
