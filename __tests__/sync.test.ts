import { createSync } from '../src/sync';
import type { Visit } from '../src/visits';

function setup() {
  const visit: Visit = {
    id: 'saved-visit',
    shop: 'Corner Store',
    note: '',
    outcome: 'Follow up',
    createdAt: Date.now() - 86400000,
    syncedAt: null,
    retryAt: 0,
    attempts: 0,
  };
  const store = {
    next: jest.fn(async () => (visit.syncedAt === null ? visit : undefined)),
    retry: jest.fn(async (_id: string, when: number) => {
      visit.attempts += 1;
      visit.retryAt = when;
    }),
    acknowledge: jest.fn(async (_id: string) => {
      visit.syncedAt = Date.now();
    }),
  };
  const send = jest.fn(async (_visit: Visit): Promise<void> => {});
  const sync = createSync(store, send, jest.fn(), jest.fn());
  return { store, visit, send, sync };
}

beforeEach(() => {
  jest.useFakeTimers();
});
afterEach(() => {
  jest.useRealTimers();
});

test('a pending visit from yesterday waits for connectivity and is sent once', async () => {
  const { sync, send, store } = setup();
  sync.wake();
  await jest.advanceTimersByTimeAsync(0);
  expect(send).not.toHaveBeenCalled();
  sync.setEnabled(true);
  sync.wake();
  sync.wake();
  await jest.advanceTimersByTimeAsync(0);
  expect(send).toHaveBeenCalledTimes(1);
  expect(store.acknowledge).toHaveBeenCalledWith('saved-visit');
});

test('failed sends stay pending and back off across worker restarts', async () => {
  const { sync, store, send, visit } = setup();
  send
    .mockRejectedValueOnce(new Error('offline'))
    .mockRejectedValueOnce(new Error('busy'));
  sync.setEnabled(true);
  await jest.advanceTimersByTimeAsync(0);
  expect(visit.attempts).toBe(1);
  sync.setEnabled(false);
  const restarted = createSync(store, send, jest.fn(), jest.fn());
  restarted.setEnabled(true);
  await jest.advanceTimersByTimeAsync(4999);
  expect(send).toHaveBeenCalledTimes(1);
  await jest.advanceTimersByTimeAsync(1);
  expect(visit.attempts).toBe(2);
  await jest.advanceTimersByTimeAsync(9999);
  expect(store.acknowledge).not.toHaveBeenCalled();
  await jest.advanceTimersByTimeAsync(1);
  expect(send).toHaveBeenCalledTimes(3);
  expect(store.acknowledge).toHaveBeenCalledTimes(1);
});

test('a save during an empty queue read schedules another pass', async () => {
  const { sync, store, send } = setup();
  store.next.mockResolvedValueOnce(undefined);
  sync.setEnabled(true);
  sync.wake();
  await jest.advanceTimersByTimeAsync(0);
  expect(send).toHaveBeenCalledTimes(1);
});

test('disconnecting cancels a scheduled retry until the next connection', async () => {
  const { sync, send, store } = setup();
  send.mockRejectedValueOnce(new Error('timeout'));
  sync.setEnabled(true);
  await jest.advanceTimersByTimeAsync(0);
  sync.setEnabled(false);
  await jest.advanceTimersByTimeAsync(60000);
  expect(send).toHaveBeenCalledTimes(1);
  expect(store.acknowledge).not.toHaveBeenCalled();

  sync.setEnabled(true);
  await jest.advanceTimersByTimeAsync(0);
  expect(send).toHaveBeenCalledTimes(2);
  expect(store.acknowledge).toHaveBeenCalledTimes(1);
});

test('a delayed retry lets another ready visit sync first', async () => {
  const { sync, store, visit, send } = setup();
  const second = { ...visit, id: 'second' };
  store.next.mockResolvedValueOnce(visit).mockResolvedValueOnce(second);
  store.acknowledge.mockImplementationOnce(async () => {
    second.syncedAt = Date.now();
  });
  send.mockRejectedValueOnce(new Error('busy'));
  sync.setEnabled(true);
  await jest.advanceTimersByTimeAsync(0);
  expect(store.acknowledge).toHaveBeenCalledWith(second.id);
  expect(visit.syncedAt).toBeNull();
  await jest.advanceTimersByTimeAsync(5000);
  expect(store.acknowledge.mock.calls).toEqual([[second.id], [visit.id]]);
});

test('backoff stops growing at one minute and success ends retries', async () => {
  const { sync, send, store, visit } = setup();
  visit.attempts = 6;
  send.mockRejectedValueOnce(new Error('busy'));
  sync.setEnabled(true);
  await jest.advanceTimersByTimeAsync(59999);
  expect(send).toHaveBeenCalledTimes(1);
  await jest.advanceTimersByTimeAsync(1);
  expect(store.acknowledge).toHaveBeenCalledWith(visit.id);
  sync.wake();
  await jest.advanceTimersByTimeAsync(120000);
  expect(send).toHaveBeenCalledTimes(2);
});
