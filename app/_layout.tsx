import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter, useSegments } from 'expo-router';

export default function RootLayout() {
  const [isReady, setIsReady] = useState(false);
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      const token = await AsyncStorage.getItem('token');
      const inAuthGroup = segments[0] === 'login';

      if (!token && !inAuthGroup) {
        // Redirect to login if unauthenticated
        router.replace('/login');
      } else if (token && inAuthGroup) {
        // Redirect to home if already authenticated
        router.replace('/');
      }
      setIsReady(true);
    };

    checkAuth();
  }, [segments]);

  if (!isReady) return null;

  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Dashboard' }} />
      <Stack.Screen name="login" options={{ title: 'Login', headerShown: false }} />
      <Stack.Screen name="book" options={{ title: 'New Booking', presentation: 'modal' }} />
      <Stack.Screen name="payment" options={{ title: 'Payment Check', presentation: 'formSheet' }} />
    </Stack>
  );
}
