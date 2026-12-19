import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../api.js';

// Loads data from the server and reloads whenever the address changes.
// Pass null to skip loading.
export function useApi(url) {
  const [state, setState] = useState({ data: null, error: '', loading: Boolean(url) });
  const latest = useRef(0);

  const load = useCallback(async () => {
    const id = ++latest.current;
    if (!url) {
      setState({ data: null, error: '', loading: false });
      return;
    }
    setState((s) => ({ ...s, loading: true }));
    try {
      const data = await api.get(url);
      if (id === latest.current) setState({ data, error: '', loading: false });
    } catch (err) {
      if (id === latest.current) setState({ data: null, error: err.message, loading: false });
    }
  }, [url]);

  useEffect(() => {
    load();
  }, [load]);

  return { ...state, reload: load };
}