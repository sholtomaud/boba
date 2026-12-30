// `import template from './x.html' with { type: 'text' }` gives a string.
declare module '*' with { type: 'text' } {
  const content: string;
  export default content;
}
