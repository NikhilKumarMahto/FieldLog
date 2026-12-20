import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import type { Draft, Visit, VisitStore } from '../visits';
import { createSync, localStub } from '../sync';

export function useVisitLog(store: VisitStore) {
  const [today, setToday] = useState(() => new Date());
  const [visits, setVisits] = useState<Visit[]>();
  const [failed, setFailed] = useState(false);
  const [online, setOnline] = useState(false);
  const [syncError, setSyncError] = useState(false);
  const syncWorker = useRef<ReturnType<typeof createSync> | null>(null);

  useEffect(() => {
    const sync = createSync(
      store,
      localStub(store),
      () => {
        setSyncError(false);
        setToday(new Date());
      },
      () => setSyncError(true),
    );
    syncWorker.current = sync;
    let active = AppState.currentState !== 'background';
    let connected = false;
    const unsubscribe = NetInfo.addEventListener(state => {
      connected =
        state.isConnected === true && state.isInternetReachable !== false;
      setOnline(connected);
      sync.setEnabled(active && connected);
    });
    const subscription = AppState.addEventListener('change', state => {
      active = state === 'active';
      if (active) {
        setToday(new Date());
        NetInfo.refresh().catch(() => {
          // Keep the last known state until the next connectivity event.
        });
      }
      sync.setEnabled(active && connected);
    });
    return () => {
      unsubscribe();
      subscription.remove();
      sync.setEnabled(false);
      syncWorker.current = null;
    };
  }, [store]);

  useEffect(() => {
    let current = true;
    store.today(today).then(
      rows => {
        if (current) {
          setVisits(rows);
          setFailed(false);
        }
      },
      () => {
        if (current) setFailed(true);
      },
    );
    const midnight = new Date(today);
    midnight.setHours(24, 0, 0, 0);
    const timer = setTimeout(
      () => setToday(new Date()),
      midnight.getTime() - Date.now(),
    );
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [store, today]);

  async function save(draft: Draft) {
    await store.save(draft);
    setToday(new Date());
    syncWorker.current?.wake();
  }

  return {
    date: today,
    visits,
    failed,
    online,
    syncError,
    save,
    refresh: () => setToday(new Date()),
  };
}
