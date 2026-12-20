import { StyleSheet } from 'react-native';
import { colors } from '../../theme/Colors';
import { Metrics } from '../../theme/Metrics';
import { sharedStyles } from '../../theme/sharedStyles';
const { spacing, font, weight, layout, radius } = Metrics;
export const styles = StyleSheet.create({
  ...sharedStyles,
  form: { padding: spacing.form, gap: spacing.field },
  noteField: { gap: spacing.field, marginBottom: spacing.field },
  note: { height: layout.noteMinHeight },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.group },
  option: {
    flexGrow: layout.fill,
    flexBasis: layout.optionBasis,
    alignItems: 'center',
    paddingVertical: spacing.optionY,
    paddingHorizontal: spacing.optionX,
    borderRadius: radius.control,
    borderWidth: layout.borderWidth,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  selected: {
    borderColor: colors.teal,
    backgroundColor: colors.successBackground,
  },
  choice: {
    color: colors.ink,
    fontSize: font.detail,
    fontWeight: weight.medium,
  },
});
