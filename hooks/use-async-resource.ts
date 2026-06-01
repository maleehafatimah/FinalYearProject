import { useEffect, useState } from 'react';

type AsyncState<T> = {
  data: T | null;
  error: string | null;
  loading: boolean;
};

type AsyncResourceOptions = {
  refreshIntervalMs?: number;
};

export function useAsyncResource<T>(
  loader: () => Promise<T>,
  deps: unknown[] = [],
  options: AsyncResourceOptions = {}
) {
  const [state, setState] = useState<AsyncState<T>>({
    data: null,
    error: null,
    loading: true,
  });

  useEffect(() => {
    let active = true;
    let interval: ReturnType<typeof setInterval> | undefined;

    async function load(showLoading: boolean) {
      setState((current) => ({
        ...current,
        error: null,
        loading: showLoading ? true : current.loading,
      }));

      try {
        const result = await loader();
        if (active) {
          setState({ data: result, error: null, loading: false });
        }
      } catch (error) {
        if (active) {
          setState({
            data: null,
            error: error instanceof Error ? error.message : 'Unable to load data.',
            loading: false,
          });
        }
      }
    }

    void load(true);

    if (options.refreshIntervalMs && options.refreshIntervalMs > 0) {
      interval = setInterval(() => {
        void load(false);
      }, options.refreshIntervalMs);
    }

    return () => {
      active = false;
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [options.refreshIntervalMs, ...deps]);

  return state;
}
