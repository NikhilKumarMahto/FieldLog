import type { ComponentPropsWithRef } from 'react';
import { Text } from 'react-native';
import { styles } from './AppText.styles';

type AppTextProps = ComponentPropsWithRef<typeof Text> & {
  variant?: keyof typeof styles;
};

export function AppText({ variant = 'body', style, ...props }: AppTextProps) {
  return <Text {...props} style={[styles[variant], style]} />;
}
