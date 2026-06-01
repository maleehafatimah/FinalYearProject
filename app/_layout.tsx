import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#07111F' },
        headerTintColor: '#64FFDA',
        headerTitleStyle: { fontWeight: 'bold' },
        contentStyle: { backgroundColor: '#07111F' },
      }}>
      <Stack.Screen name="index" options={{ title: 'Home' }} />
      <Stack.Screen name="live-tracking" options={{ title: 'Live Tracking' }} />
      <Stack.Screen name="routes" options={{ title: 'Routes' }} />
      <Stack.Screen name="schedules" options={{ title: 'Schedules' }} />
      <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'About' }} />
    </Stack>
  );
}
