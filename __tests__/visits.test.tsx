import { useState } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import NetInfo from '@react-native-community/netinfo';
import type { ScreenProps } from '../src/navigation/RootNavigator';
import { VisitsProvider } from '../src/providers/VisitsProvider';
import { TodayScreen } from '../src/screens/Today/TodayScreen';
import { LogVisitScreen } from '../src/screens/LogVisit/LogVisitScreen';
import {
  openVisits,
  type Draft,
  type Visit,
  type VisitStore,
} from '../src/visits';

jest.mock('@op-engineering/op-sqlite', () => ({ open: jest.fn() }));
jest.mock('../src/visits', () => ({
  ...jest.requireActual('../src/visits'),
  openVisits: jest.fn(),
}));
jest.mock('@react-native-community/netinfo', () => ({
  addEventListener: jest.fn(),
}));
jest.mock('@react-navigation/native', () => ({ usePreventRemove: jest.fn() }));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: jest.requireActual('react-native').View,
}));

// React Native lazily transforms native components on the first cold render.
jest.setTimeout(60000);

// Exercise the two screens with the real provider, sync worker and local stub.
function VisitFlow() {
  const [editing, setEditing] = useState(false);
  const navigation: Pick<
    ScreenProps<'Today'>['navigation'],
    'navigate' | 'goBack'
  > = {
    navigate: () => setEditing(true),
    goBack: () => setEditing(false),
  };
  if (editing) {
    const props = {
      navigation,
      route: { key: 'form', name: 'LogVisit' },
    } as ScreenProps<'LogVisit'>;
    return <LogVisitScreen {...props} />;
  }
  const props = {
    navigation,
    route: { key: 'list', name: 'Today' },
  } as ScreenProps<'Today'>;
  return <TodayScreen {...props} />;
}

async function openForm() {
  let row: Visit | undefined;
  const store = {
    save: jest.fn(async (draft: Draft) => {
      row = {
        ...draft,
        id: 'visit-1',
        createdAt: Date.now(),
        attempts: 0,
        retryAt: 0,
        syncedAt: null,
      };
    }),
    today: async () => (row ? [{ ...row }] : []),
    next: async () => (row?.syncedAt === null ? { ...row } : undefined),
    retry: jest.fn(async (id: string, retryAt: number) => {
      if (row?.id === id) row = { ...row, attempts: row.attempts + 1, retryAt };
    }),
    receive: jest.fn(async (_visit: Visit) => {}),
    acknowledge: jest.fn(async (id: string) => {
      if (row?.id === id) row = { ...row, syncedAt: Date.now() };
    }),
  } satisfies VisitStore;
  jest.mocked(openVisits).mockResolvedValue(store);
  const subscribe = jest.mocked(NetInfo.addEventListener);
  subscribe.mockClear().mockReturnValue(jest.fn());
  await render(
    <VisitsProvider>
      <VisitFlow />
    </VisitsProvider>,
  );
  const listener = subscribe.mock.calls[0][0];
  async function setOnline(connected: boolean) {
    await act(async () => {
      listener({
        isConnected: connected,
        isInternetReachable: connected,
      } as Parameters<typeof listener>[0]);
    });
  }
  await setOnline(false);
  await fireEvent.press(screen.getByText(/Log visit/));
  return { store, setOnline };
}

async function enterShop(shop: string) {
  await fireEvent.changeText(screen.getByLabelText('Shop name'), shop);
  await fireEvent.press(screen.getByText('Follow up'));
}

async function saveVisit() {
  await fireEvent.press(screen.getByText('Save visit'));
}

test('blank shop and missing outcome show field errors without saving', async () => {
  const { store } = await openForm();
  await fireEvent.changeText(screen.getByLabelText('Shop name'), '   ');
  await saveVisit();
  expect(await screen.findByText('Enter a shop name.')).toBeOnTheScreen();
  expect(screen.getByText('Choose a visit outcome.')).toBeOnTheScreen();
  expect(store.save).not.toHaveBeenCalled();
});

test('a failed local write preserves the draft and allows resubmission', async () => {
  const { store } = await openForm();
  store.save.mockRejectedValueOnce(new Error('disk full'));
  await enterShop('  Market  ');
  await fireEvent.changeText(screen.getByLabelText('Note'), '  Back Friday  ');
  await saveVisit();
  expect(await screen.findByText(/wasn’t saved/)).toBeOnTheScreen();
  expect(screen.getByDisplayValue('  Back Friday  ')).toBeOnTheScreen();
  await saveVisit();
  expect(await screen.findByText('Market')).toBeOnTheScreen();
  expect(store.save).toHaveBeenLastCalledWith({
    shop: 'Market',
    outcome: 'Follow up',
    note: 'Back Friday',
  });
  expect(screen.getByText('Pending')).toBeOnTheScreen();
  expect(store.receive).not.toHaveBeenCalled();
});

test('an offline visit stays pending through a stub failure and syncs on retry', async () => {
  jest.useFakeTimers();
  try {
    const { store, setOnline } = await openForm();
    await enterShop('Retry Demo');
    await saveVisit();
    expect(await screen.findByText('Pending')).toBeOnTheScreen();
    expect(screen.getByText(/Offline/)).toBeOnTheScreen();
    expect(store.save).toHaveBeenCalledTimes(1);
    expect(store.retry).not.toHaveBeenCalled();
    await setOnline(true);
    await act(async () => {
      await jest.advanceTimersByTimeAsync(600);
    });
    expect(store.retry).toHaveBeenCalledTimes(1);
    expect(store.acknowledge).not.toHaveBeenCalled();
    expect(screen.getByText('Pending')).toBeOnTheScreen();
    await act(async () => {
      await jest.advanceTimersByTimeAsync(5600);
    });
    expect(store.receive).toHaveBeenCalledTimes(1);
    expect(store.acknowledge).toHaveBeenCalledWith('visit-1');
    expect(screen.getByText(/✓\s+Synced/)).toBeOnTheScreen();
    expect(screen.queryByText('Pending')).toBeNull();
  } finally {
    jest.useRealTimers();
  }
});
