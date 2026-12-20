import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from './src/navigation/RootNavigator';
import { VisitsProvider } from './src/providers/VisitsProvider';

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <VisitsProvider>
        <RootNavigator />
      </VisitsProvider>
    </SafeAreaProvider>
  );
}
