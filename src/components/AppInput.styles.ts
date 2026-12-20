import { StyleSheet } from 'react-native';
import { colors } from '../theme/Colors';
import { Metrics } from '../theme/Metrics';

const { layout, radius, spacing, font } = Metrics;

export const styles = StyleSheet.create({
  input: {
    backgroundColor: colors.white,
    borderWidth: layout.borderWidth,
    borderColor: colors.border,
    borderRadius: radius.control,
    padding: spacing.input,
    fontSize: font.input,
    color: colors.ink,
  },
  multiline: { minHeight: layout.noteMinHeight, textAlignVertical: 'top' },
  invalid: { borderColor: colors.error },
});
