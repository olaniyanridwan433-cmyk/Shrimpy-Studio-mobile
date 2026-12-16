import { useCallback, useEffect, useRef, useState } from 'react';
import { api, withQuery } from './client';

// Single-resource loader. loading is true only for the first load (no data yet).
export function useFetch(path, params) {
  const key = path ? withQuery(path, params) : null;
  const [state, setState] = useState({ data: null, error: null, loading: !!key, refreshing: false });
  const gen = useRef(0);

  const load = useCallback(
    async (mode) => {
      if (!key) return;
      const my = ++gen.current;
      setState((s) => ({
        ...s,
        loading: mode === 'initial',
        refreshing: mode === 'refresh',
        error: mode === 'initial' ? null : s.error,
      }));
      try {
        const data = await api.get(key);
        if (my !== gen.current) return;
        setState({ data, error: null, loading: false, refreshing: false });
      } catch (error) {
        if (my !== gen.current) return;
        setState((s) => ({ ...s, error, loading: false, refreshing: false }));
      }
    },
    [key]
  );

  useEffect(() => {
    setState({ data: null, error: null, loading: !!key, refreshing: false });
    load('initial');
    return () => {
      gen.current++;
    };
  }, [key, load]);

  return {
    ...state,
    reload: useCallback(() => load('initial'), [load]),
    refresh: useCallback(() => load('refresh'), [load]),
    silentRefresh: useCallback(() => load('silent'), [load]),
  };
}

const EMPTY = { items: [], page: 0, hasMore: false, total: 0, loading: false, refreshing: false, loadingMore: false, error: null, moreError: false };

// Paged list loader for the contract's { items, page, limit, total, hasMore } responses.
export function usePaged(path, params, { limit = 20, enabled = true } = {}) {
  const key = enabled && path ? withQuery(path, params) : null;
  const [s, setS] = useState({ ...EMPTY, loading: !!key });
  const gen = useRef(0);
  const busyMore = useRef(false);
  const ref = useRef(s);
  ref.current = s;

  const run = useCallback(
    async (mode) => {
      if (!key) return;
      const cur = ref.current;
      if (mode === 'more') {
        if (busyMore.current || !cur.hasMore || cur.loading || cur.refreshing || cur.page < 1) return;
        busyMore.current = true;
      }
      const my = mode === 'more' ? gen.current : ++gen.current;
      const page = mode === 'more' ? cur.page + 1 : 1;
      setS((p) => ({
        ...p,
        loading: mode === 'initial',
        refreshing: mode === 'refresh',
        loadingMore: mode === 'more',
        moreError: false,
        error: mode === 'initial' ? null : p.error,
      }));
      try {
        const res = await api.get(key, { page, limit });
        if (my !== gen.current) return;
        setS((p) => {
          const base = mode === 'more' ? p.items : [];
          const seen = new Set(base.map((i) => i.id));
          const merged = base.slice();
          (res.items || []).forEach((it) => {
            if (!seen.has(it.id)) {
              seen.add(it.id);
              merged.push(it);
            }
          });
          return {
            items: merged,
            page: res.page || page,
            hasMore: !!res.hasMore,
            total: typeof res.total === 'number' ? res.total : merged.length,
            loading: false,
            refreshing: false,
            loadingMore: false,
            error: null,
            moreError: false,
          };
        });
      } catch (error) {
        if (my !== gen.current) return;
        setS((p) => ({
          ...p,
          loading: false,
          refreshing: false,
          loadingMore: false,
          error: mode === 'more' ? p.error : error,
          moreError: mode === 'more',
        }));
      } finally {
        if (mode === 'more') busyMore.current = false;
      }
    },
    [key, limit]
  );

  useEffect(() => {
    busyMore.current = false;
    setS({ ...EMPTY, loading: !!key });
    run('initial');
    return () => {
      gen.current++;
      busyMore.current = false;
    };
  }, [key, run]);

  return {
    ...s,
    reload: useCallback(() => run('initial'), [run]),
    refresh: useCallback(() => run('refresh'), [run]),
    loadMore: useCallback(() => run('more'), [run]),
  };
}
