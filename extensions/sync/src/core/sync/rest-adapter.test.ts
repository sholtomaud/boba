import { test, describe } from 'node:test';
import assert from 'node:assert';
import { restAdapter } from './rest-adapter.ts';

/** An adapter whose requests are recorded and all answered with `reply`. */
function setup(url: string, reply: () => Response) {
  const requests: { url: string; init: RequestInit }[] = [];
  const adapter = restAdapter(url, async (input, init) => {
    requests.push({ url: String(input), init: init! });
    return reply();
  });
  return { adapter, requests };
}

const change = {
  collection: 'tasks',
  id: 'a',
  value: { id: 'a' },
  updatedAt: 1,
};

describe('restAdapter', () => {
  test('pulls with GET, sending the checkpoint once there is one', async () => {
    const body = { changes: [change], checkpoint: 'x&y' };
    const { adapter, requests } = setup('/api/changes', () =>
      Response.json(body)
    );
    assert.deepStrictEqual(await adapter.pull(undefined), body);
    await adapter.pull('x&y');
    await adapter.pull(0);
    assert.deepStrictEqual(
      requests.map(({ url }) => url),
      ['/api/changes', '/api/changes?since=x%26y', '/api/changes?since=0']
    );
    // The service worker and the HTTP cache must not answer for the server.
    assert.strictEqual(requests[0].init.cache, 'no-store');
  });

  test('keeps a query string that the URL already has', async () => {
    const { adapter, requests } = setup('/api?list=1', () =>
      Response.json({ changes: [], checkpoint: 1 })
    );
    await adapter.pull(5);
    assert.strictEqual(requests[0].url, '/api?list=1&since=5');
  });

  test('pushes with POST', async () => {
    const { adapter, requests } = setup(
      '/api/changes',
      () => new Response(null, { status: 204 })
    );
    await adapter.push([change]);
    const [{ url, init }] = requests;
    assert.strictEqual(url, '/api/changes');
    assert.strictEqual(init.method, 'POST');
    assert.deepStrictEqual(JSON.parse(String(init.body)), {
      changes: [change],
    });
  });

  test('rejects on an error status or an answer in another shape', async () => {
    const failing = setup('/api', () => new Response('', { status: 500 }));
    await assert.rejects(failing.adapter.pull(undefined), /500/);
    await assert.rejects(failing.adapter.push([change]), /500/);

    const odd = setup('/api', () => Response.json([change]));
    await assert.rejects(odd.adapter.pull(undefined), /changes, checkpoint/);
  });
});
