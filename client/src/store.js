import { useState, useEffect, useCallback, useRef } from 'react';

// Offline-first: localStorage is shown instantly; changes made offline are queued and synced later.
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const put = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const ok = async p => { const r = await p; if (!r.ok) throw new Error('fail'); };

export function useStore() {
  const [txs, setTxs] = useState(() => get('txs', []));
  const [queue, setQueue] = useState(() => get('queue', []));
  const [online, setOnline] = useState(navigator.onLine);
  const q = useRef(queue);

  const save = (t, qq) => { setTxs(t); setQueue(qq); q.current = qq; put('txs', t); put('queue', qq); };

  const sync = useCallback(async () => {
    const pending = [...q.current];
    try {
      while (pending.length) {
        const op = pending[0];
        if (op.t === 'add') {
          const { _id, ...body } = op.tx;
          await ok(fetch('/api/transactions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }));
        } else await ok(fetch('/api/transactions/' + op.id, { method: 'DELETE' }));
        pending.shift();
      }
      const r = await fetch('/api/transactions');
      if (!r.ok) throw new Error('fail');
      save(await r.json(), []);
      setOnline(true);
    } catch { q.current = pending; put('queue', pending); setQueue(pending); setOnline(false); }
  }, []);

  useEffect(() => {
    sync();
    const on = () => sync(), off = () => setOnline(false);
    window.addEventListener('online', on); window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, [sync]);

  const add = tx => { const t = { ...tx, _id: 'tmp-' + Date.now() }; save([t, ...txs], [...queue, { t: 'add', tx: t }]); sync(); };
  const remove = id => {
    const rest = txs.filter(t => t._id !== id);
    if (id.startsWith('tmp-')) save(rest, queue.filter(o => !(o.t === 'add' && o.tx._id === id)));
    else save(rest, [...queue, { t: 'del', id }]);
    sync();
  };
  return { txs, add, remove, online, pending: queue.length };
}
