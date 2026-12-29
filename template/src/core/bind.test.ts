import { test, describe } from 'node:test';
import assert from 'node:assert';
import { parseBindings } from './bind.ts';

describe('parseBindings', () => {
  test('a bare key sets the text', () => {
    assert.deepStrictEqual(parseBindings('count'), [
      { target: 'text', key: 'count' },
    ]);
  });

  test('several bindings are separated by whitespace', () => {
    assert.deepStrictEqual(parseBindings(' label\n  hidden:isEmpty '), [
      { target: 'text', key: 'label' },
      { target: 'hidden', key: 'isEmpty' },
    ]);
  });

  test('the key follows the last colon, so attribute names may contain one', () => {
    assert.deepStrictEqual(parseBindings('xlink:href:icon'), [
      { target: 'xlink:href', key: 'icon' },
    ]);
  });

  test('an empty attribute binds nothing', () => {
    assert.deepStrictEqual(parseBindings(' '), []);
  });
});
