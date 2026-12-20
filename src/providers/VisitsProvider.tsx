import {
  createContext,
  useContext,
  useEffect,
  useState,
  type PropsWithChildren,
} from 'react';
import { ActivityIndicator, View } from 'react-native';
import { AppText } from '../components/AppText';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Action } from '../components/Action';
import { useVisitLog } from '../hooks/useVisitLog';
import { sharedStyles as styles } from '../theme/sharedStyles';
import { openVisits, type VisitStore } from '../visits';

const VisitsContext = createContext<ReturnType<typeof useVisitLog> | null>(
  null,
);

export function useVisits() {
  const value = useContext(VisitsContext);
  if (!value) throw new Error('useVisits requires VisitsProvider');
  return value;
}

function ReadyVisits({
  store,
  children,
}: PropsWithChildren<{ store: VisitStore }>) {
  const value = useVisitLog(store);
  return (
    <VisitsContext.Provider value={value}>{children}</VisitsContext.Provider>
  );
}

export function VisitsProvider({ children }: PropsWithChildren) {
  const [store, setStore] = useState<VisitStore>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    openVisits().then(
      db => {
        if (current) setStore(db);
      },
      () => {
        if (current) setFailed(true);
      },
    );
    return () => {
      current = false;
    };
  }, [attempt]);

  if (store) return <ReadyVisits store={store}>{children}</ReadyVisits>;
  return (
    <SafeAreaView style={styles.page}>
      {failed ? (
        <View style={styles.center}>
          <AppText variant="error">Couldn’t open the visit log.</AppText>
          <Action
            label="Try again"
            onPress={() => {
              setFailed(false);
              setAttempt(value => value + 1);
            }}
          />
        </View>
      ) : (
        <ActivityIndicator style={styles.center} />
      )}
    </SafeAreaView>
  );
}
