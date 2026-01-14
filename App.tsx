import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LoginScreen } from './src/presentation/screens/LoginScreen';
import { LobbyScreen } from './src/presentation/screens/LobbyScreen';
import { GameScreen } from './src/presentation/screens/GameScreen';
import { socketClient } from './src/infrastructure/socket';

const Stack = createNativeStackNavigator();

export default function App() {
  useEffect(() => {
    // Cleanup on unmount
    return () => {
      socketClient.disconnect();
    };
  }, []);

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Login" screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Lobby" component={LobbyScreen} />
          <Stack.Screen name="Game" component={GameScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
