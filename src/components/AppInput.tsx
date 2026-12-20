import type { ComponentPropsWithRef } from 'react';
import { TextInput } from 'react-native';
import { colors } from '../theme/Colors';
import { AppText } from './AppText';
import { styles } from './AppInput.styles';

type AppInputProps = ComponentPropsWithRef<typeof TextInput> & {
  label: string;
  optional?: boolean;
  error?: string;
};

export function AppInput({
  label,
  optional,
  error,
  multiline,
  style,
  ...props
}: AppInputProps) {
  return (
    <>
      <AppText variant="label">
        {label}
        {optional && <AppText variant="detail"> (optional)</AppText>}
      </AppText>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.placeholder}
        multiline={multiline}
        {...props}
        style={[
          styles.input,
          multiline && styles.multiline,
          style,
          !!error && styles.invalid,
        ]}
      />
      {!!error && (
        <AppText
          variant="error"
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
        >
          {error}
        </AppText>
      )}
    </>
  );
}
