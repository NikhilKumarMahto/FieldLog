import { StyleSheet } from 'react-native';
import { colors } from '../theme/Colors';
import { Metrics } from '../theme/Metrics';

const { font, spacing, weight } = Metrics;

export const styles = StyleSheet.create({
  body: { color: colors.ink, fontSize: font.body },
  label: {
    fontSize: font.body,
    fontWeight: weight.bold,
    color: colors.ink,
    marginTop: spacing.field,
  },
  brand: {
    fontWeight: weight.heavy,
    color: colors.teal,
    fontSize: font.action,
    paddingVertical: spacing.brand,
  },
  title: {
    fontSize: font.title,
    letterSpacing: font.titleTracking,
    fontWeight: weight.heavy,
    color: colors.ink,
    marginTop: spacing.section,
  },
  detail: {
    color: colors.muted,
    fontSize: font.detail,
    fontWeight: weight.regular,
  },
  hint: { textAlign: 'center', color: colors.muted, fontSize: font.detail },
  error: {
    color: colors.error,
    fontSize: font.body,
    marginVertical: spacing.message,
  },
});
