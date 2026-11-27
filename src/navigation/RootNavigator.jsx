import React from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSelector } from 'react-redux';
import LoginScreen from '../screens/LoginScreen';
import NewSubmissionScreen from '../screens/NewSubmissionScreen';
import CustomerSignatureScreen from '../screens/CustomerSignatureScreen';
import SubmissionDetailScreen from '../screens/SubmissionDetailScreen';
import CustomerCodeScreen from '../screens/CustomerCodeScreen';
import CustomerSignScreen from '../screens/CustomerSignScreen';
import MainTabs from './MainTabs';
import { useTheme } from '../theme/useTheme';
import { selectIsAuthenticated } from '../store/authSlice';

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  const { colors, isDark, typography } = useTheme();
  const isAuthenticated = useSelector(selectIsAuthenticated);

  const base = isDark ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      notification: colors.accent,
    },
  };

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
          headerTitleStyle: typography.h3,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        {isAuthenticated ? (
          <>
            <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
            <Stack.Screen
              name="NewSubmission"
              component={NewSubmissionScreen}
              options={{ title: 'New submission', headerBackTitle: 'Back' }}
            />
            <Stack.Screen
              name="CustomerSignature"
              component={CustomerSignatureScreen}
              options={{
                headerShown: false,
                presentation: 'fullScreenModal',
                animation: 'slide_from_bottom',
                gestureEnabled: false, // a swipe must not dismiss the pad while signing
              }}
            />
            <Stack.Screen
              name="SubmissionDetail"
              component={SubmissionDetailScreen}
              options={{ title: 'Submission', headerBackTitle: 'Back' }}
            />
          </>
        ) : (
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        )}

        {/* Customer signing (no login): the customer enters the cashier's code, reviews and signs. */}
        <Stack.Screen
          name="CustomerCode"
          component={CustomerCodeScreen}
          options={{ title: 'Customer signing', headerBackTitle: 'Back' }}
        />
        <Stack.Screen
          name="CustomerSign"
          component={CustomerSignScreen}
          options={{ headerShown: false, gestureEnabled: false }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
