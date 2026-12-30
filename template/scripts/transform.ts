// The whole "toolchain" for browser code: remove the types and leave the rest
// of each file as it was written. Used by serve.ts and build.ts.
import { stripTypeScriptTypes } from 'node:module';

/** TypeScript to the JavaScript a browser runs. Line and column don't change. */
export const strip = (source: string) => stripTypeScriptTypes(source);

/**
 * Points relative imports at the `.js` files of a build. Static hosts send
 * `.ts` as video (`video/mp2t`), which browsers refuse to run as a module.
 */
export const renameImports = (source: string) =>
  source.replace(
    /(\bfrom\s*|\bimport\s*\(?\s*)(['"`])(\.{1,2}\/[^'"`\n]*)\.ts\2/g,
    '$1$2$3.js$2'
  );

/** Puts the path the app is served from into index.html's `<base href>`. */
export function setBase(html: string, base: string) {
  const path = `/${base}/`.replace(/\/+/g, '/');
  return html.replace('%BASE_URL%', path);
}

/**
 * Replaces native text imports with the text itself, which saves the browser
 * a request per file and works in browsers without text imports.
 * @param read Returns the content of an imported file.
 */
export const inlineText = (source: string, read: (file: string) => string) =>
  source.replace(
    /^import (\w+) from (['"])(\.[^'"]+)\2 with \{ type: (['"])text\4 \};/gm,
    (_, name, _quote, file) => `const ${name} = ${JSON.stringify(read(file))};`
  );

/** The relative files a built module imports or re-exports from. */
export const staticImports = (source: string): string[] =>
  Array.from(
    source.matchAll(
      /^(?:(?:import|export)\s[^;'"()=]*?\bfrom\s*|import\s*)['"](\.[^'"]+)['"]/gm
    ),
    (match) => match[1]
  );
