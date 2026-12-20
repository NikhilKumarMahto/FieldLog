import { NavigationContainer } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { TodayScreen } from '../screens/Today/TodayScreen';
import { LogVisitScreen } from '../screens/LogVisit/LogVisitScreen';
import { colors } from '../theme/Colors';

type RootStackParamList = {
  Today: undefined;
  LogVisit: undefined;
};
export type ScreenProps<Route extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, Route>;

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.page },
        }}
      >
        <Stack.Screen name="Today" component={TodayScreen} />
        <Stack.Screen name="LogVisit" component={LogVisitScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
