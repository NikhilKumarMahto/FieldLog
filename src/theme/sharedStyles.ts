import { StyleSheet } from 'react-native';
import { colors } from './Colors';
import { Metrics } from './Metrics';

const { spacing, layout } = Metrics;
export const sharedStyles = StyleSheet.create({
  page: { flex: layout.fill, backgroundColor: colors.page },
  fill: { flex: layout.fill },
  center: {
    flex: layout.fill,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.screen,
    gap: spacing.group,
  },
});
