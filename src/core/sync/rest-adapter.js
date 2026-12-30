                                                                         

/**
 * Syncs with one URL of a JSON API:
 *
 * - `GET <url>?since=<checkpoint>` answers `{ changes, checkpoint }`: every
 *   record changed or deleted after the checkpoint, and the checkpoint to send
 *   next time. Without `since`, it answers with every record.
 * - `POST <url>` with `{ changes }` saves each change, unless the server's
 *   version of that record has the same or a newer `updatedAt`. Any 2xx status
 *   means that they are all dealt with.
 *
 * The checkpoint must come from a counter of the server's own, not from
 * `updatedAt`: a change made offline arrives long after its `updatedAt`.
 *
 * @param request Replaces `fetch`, for example to add an `Authorization` header.
 */
export function restAdapter(
  url        ,
  request               = fetch
)              {
  async function send(target        , init             ) {
    const response = await request(target, {
      cache: 'no-store',
      signal: AbortSignal.timeout(30_000),
      ...init,
    });
    if (!response.ok) {
      throw new Error(`${init.method} ${target}: HTTP ${response.status}`);
    }
    return response;
  }

  return {
    async pull(since             ) {
      const query =
        since === undefined
          ? ''
          : `${url.includes('?') ? '&' : '?'}since=${encodeURIComponent(since)}`;
      const response = await send(url + query, { method: 'GET' });
      const { changes, checkpoint } = await response.json();
      if (!Array.isArray(changes) || checkpoint == null) {
        throw new Error(`GET ${url} did not answer { changes, checkpoint }`);
      }
      return { changes, checkpoint };
    },

    async push(changes          ) {
      await send(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ changes }),
      });
    },
  };
}
