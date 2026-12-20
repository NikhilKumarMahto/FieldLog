import { StyleSheet } from 'react-native';
import { colors } from '../../theme/Colors';
import { Metrics } from '../../theme/Metrics';
import { sharedStyles } from '../../theme/sharedStyles';
const { spacing, font, weight, layout, radius, paper } = Metrics;
export const styles = StyleSheet.create({
  ...sharedStyles,
  header: {
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.headerTop,
    gap: spacing.compact,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.row,
  },
  summary: {
    marginTop: spacing.section,
    backgroundColor: colors.ink,
    padding: spacing.summary,
    borderRadius: radius.card,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.summaryGap,
  },
  total: {
    color: colors.white,
    fontSize: font.heading,
    fontWeight: weight.bold,
  },
  count: {
    color: colors.summaryText,
    fontSize: font.caption,
    fontWeight: weight.medium,
  },
  list: { padding: spacing.screen, gap: spacing.field, flexGrow: layout.fill },
  card: {
    borderWidth: layout.borderWidth,
    borderColor: colors.cardBorder,
    backgroundColor: colors.white,
    padding: spacing.card,
    borderRadius: radius.card,
    gap: spacing.cardGap,
  },
  shop: {
    fontSize: font.heading,
    fontWeight: weight.bold,
    color: colors.ink,
    flex: layout.fill,
  },
  badge: {
    fontSize: font.badge,
    fontWeight: weight.medium,
    paddingHorizontal: spacing.badgeX,
    paddingVertical: spacing.badgeY,
    borderRadius: radius.badge,
  },
  pending: { color: colors.pending, backgroundColor: colors.pendingBackground },
  success: { color: colors.teal, backgroundColor: colors.successBackground },
  note: {
    color: colors.ink,
    fontSize: font.body,
    lineHeight: font.bodyLineHeight,
    marginTop: spacing.compact,
  },
  paper: {
    width: paper.width,
    height: paper.height,
    padding: paper.padding,
    gap: paper.gap,
    justifyContent: 'center',
    backgroundColor: colors.paper,
    borderRadius: paper.radius,
    transform: [{ rotate: paper.rotation }],
    marginBottom: paper.marginBottom,
  },
  line: {
    height: paper.line,
    borderRadius: paper.line,
    backgroundColor: colors.teal,
  },
  short: { width: paper.shortLine },
  empty: { color: colors.ink, fontWeight: weight.bold, fontSize: font.empty },
  footer: {
    paddingHorizontal: spacing.screen,
    paddingVertical: spacing.section,
  },
});
