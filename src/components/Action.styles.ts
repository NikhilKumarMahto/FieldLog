import { StyleSheet } from 'react-native';
import { colors } from '../theme/Colors';
import { Metrics } from '../theme/Metrics';

const { spacing, font, weight, layout, radius } = Metrics;
export const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.teal,
    borderRadius: radius.button,
    padding: spacing.button,
    alignItems: 'center',
  },
  buttonText: {
    color: colors.white,
    fontSize: font.action,
    fontWeight: weight.bold,
  },
  dim: { opacity: layout.dimOpacity },
});
