import { ActivityIndicator, FlatList, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Action } from '../../components/Action';
import type { ScreenProps } from '../../navigation/RootNavigator';
import { useVisits } from '../../providers/VisitsProvider';
import type { Visit } from '../../visits';
import { styles } from './TodayScreen.styles';

function VisitRow({ visit }: { visit: Visit }) {
  const synced = visit.syncedAt !== null;
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <AppText style={styles.shop}>{visit.shop}</AppText>
        <AppText
          style={[styles.badge, synced ? styles.success : styles.pending]}
        >
          {synced ? '✓  Synced' : 'Pending'}
        </AppText>
      </View>
      <AppText variant="detail">
        {new Date(visit.createdAt).toLocaleTimeString(undefined, {
          hour: 'numeric',
          minute: '2-digit',
        })}{' '}
        · {visit.outcome}
      </AppText>
      {!!visit.note && <AppText style={styles.note}>{visit.note}</AppText>}
    </View>
  );
}

export function TodayScreen({ navigation }: ScreenProps<'Today'>) {
  const { date, visits, online, failed, syncError, refresh } = useVisits();
  const pending = visits?.filter(item => item.syncedAt === null).length ?? 0;
  return (
    <SafeAreaView style={styles.page}>
      <View style={styles.header}>
        <View style={styles.row}>
          <AppText variant="brand">FieldLog</AppText>
          <AppText
            style={[styles.badge, online ? styles.success : styles.pending]}
          >
            {online ? '●  Online' : '●  Offline'}
          </AppText>
        </View>
        <AppText variant="title" accessibilityRole="header">
          Today’s visits
        </AppText>
        <AppText variant="detail">
          {date.toLocaleDateString(undefined, {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
          })}
        </AppText>
        {visits && !failed && (
          <View style={styles.summary}>
            <AppText style={styles.total}>{visits.length} logged</AppText>
            <AppText style={styles.count}>
              {visits.length - pending} synced · {pending} pending
            </AppText>
          </View>
        )}
        {syncError && (
          <AppText variant="error">
            Sync delayed. Retrying automatically.
          </AppText>
        )}
      </View>
      {failed ? (
        <View style={styles.center}>
          <AppText variant="error">Couldn’t load today’s visits.</AppText>
          <Action label="Reload visits" onPress={refresh} />
        </View>
      ) : visits ? (
        <FlatList
          data={visits}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => <VisitRow visit={item} />}
          ListEmptyComponent={
            <View style={styles.center}>
              <View style={styles.paper}>
                <View style={styles.line} />
                <View style={styles.line} />
                <View style={[styles.line, styles.short]} />
              </View>
              <AppText style={styles.empty}>No visits yet today</AppText>
              <AppText variant="hint">
                Log your first shop visit, even offline.
              </AppText>
            </View>
          }
        />
      ) : (
        <ActivityIndicator style={styles.center} />
      )}
      <View style={styles.footer}>
        <Action
          label="＋  Log visit"
          onPress={() => navigation.navigate('LogVisit')}
        />
      </View>
    </SafeAreaView>
  );
}
