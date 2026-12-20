import type { Visit, VisitStore } from './visits';

export function localStub(store: VisitStore) {
  return async (visit: Visit) => {
    await new Promise<void>(resolve => setTimeout(resolve, 600));
    if (visit.shop === 'Retry Demo' && visit.attempts === 0) {
      throw new Error('Simulated temporary outage');
    }
    await store.receive(visit);
  };
}

export function createSync(
  store: Pick<VisitStore, 'next' | 'acknowledge' | 'retry'>,
  send: (visit: Visit) => Promise<void>,
  changed: () => void,
  onError: () => void,
) {
  let enabled = false;
  let running = false;
  let requested = false;
  let timer: ReturnType<typeof setTimeout> | undefined;

  async function drain() {
    while (enabled) {
      requested = false;
      const visit = await store.next();
      if (!enabled || !visit) return;
      const delay = visit.retryAt - Date.now();
      if (delay > 0) {
        timer = setTimeout(wake, Math.min(delay, 60000));
        return;
      }
      try {
        await send(visit);
      } catch {
        if (!enabled) return;
        const backoff = Math.min(5000 * 2 ** visit.attempts, 60000);
        await store.retry(visit.id, Date.now() + backoff);
        changed();
        continue;
      }
      await store.acknowledge(visit.id);
      changed();
    }
  }

  function wake() {
    if (!enabled) return;
    clearTimeout(timer);
    if (running) {
      // A save may have committed while the last queue read was in flight.
      requested = true;
      return;
    }
    running = true;
    drain()
      .catch(() => {
        if (enabled) {
          onError();
          timer = setTimeout(wake, 5000);
        }
      })
      .finally(() => {
        running = false;
        if (requested) wake();
      });
  }

  return {
    wake,
    setEnabled(value: boolean) {
      enabled = value;
      clearTimeout(timer);
      if (enabled) wake();
    },
  };
}
