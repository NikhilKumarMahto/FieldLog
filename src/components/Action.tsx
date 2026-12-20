import { Pressable } from 'react-native';
import { AppText } from './AppText';
import { styles } from './Action.styles';

type ActionProps = { label: string; onPress: () => void; disabled?: boolean };

export function Action({ label, onPress, disabled }: ActionProps) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        (pressed || disabled) && styles.dim,
      ]}
    >
      <AppText style={styles.buttonText}>{label}</AppText>
    </Pressable>
  );
}
