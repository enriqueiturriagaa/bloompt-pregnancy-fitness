import React, { useState, useEffect, useRef } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { View, StyleSheet, Text, Platform, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import * as Font from 'expo-font';

// BloomPT Theme
import theme from './src/theme';
const { colors, typography, spacing, borderRadius, shadows } = theme;

// Supabase
import { supabase, onAuthStateChange, getUserProfile } from './src/services/supabase';

// Notifications
import { notificationService } from './src/services/notifications';

// Screens
import OnboardingScreen from './src/screens/OnboardingScreen';
import HomeScreen from './src/screens/HomeScreen';
import WeekViewScreen from './src/screens/WeekViewScreen';
import WorkoutScreen from './src/screens/WorkoutScreen';
import ExerciseDetailScreen from './src/screens/ExerciseDetailScreen';
import PainReliefScreen from './src/screens/PainReliefScreen';
import DailyTipsScreen from './src/screens/DailyTipsScreen';
import WorkoutHistoryScreen from './src/screens/WorkoutHistoryScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import PostpartumScreen from './src/screens/PostpartumScreen';
import SubscriptionScreen from './src/screens/SubscriptionScreen';

// Components
import PreWorkoutCheckin from './src/components/PreWorkoutCheckin';

const Stack = createNativeStackNavigator();

export default function App() {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [initialRoute, setInitialRoute] = useState('Onboarding');
  const navigationRef = useRef();
  const notificationListener = useRef();
  const responseListener = useRef();

  useEffect(() => {
    // Check for existing session on mount
    checkSession();
    
    // Initialize notifications
    initializeNotifications();
    
    // Listen for auth state changes
    const { data: { subscription } } = onAuthStateChange(async (event, session) => {
      console.log('Auth state changed:', event);
      
      if (event === 'SIGNED_IN' && session) {
        setUser(session.user);
        await fetchUserProfile();
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        setUserProfile(null);
      }
    });

    return () => {
      subscription?.unsubscribe();
      if (notificationListener.current) {
        Notifications.removeNotificationSubscription(notificationListener.current);
      }
      if (responseListener.current) {
        Notifications.removeNotificationSubscription(responseListener.current);
      }
    };
  }, []);

  const checkSession = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user) {
        setUser(session.user);
        await fetchUserProfile();
      } else {
        // Fallback to AsyncStorage for backward compatibility
        if (Platform.OS !== 'web') {
          const storedUser = await AsyncStorage.getItem('user');
          if (storedUser) {
            // User has local data but no Supabase session
            // They should go through onboarding to create account
            console.log('Found local user data, but no Supabase session');
          }
        }
      }
    } catch (error) {
      console.error('Error checking session:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserProfile = async () => {
    try {
      const { data, error } = await getUserProfile();
      
      if (data) {
        setUserProfile(data);
        setInitialRoute('Home');
      } else if (error?.code === 'PGRST116') {
        // No profile found - user needs to complete onboarding
        console.log('No profile found, user needs onboarding');
        setInitialRoute('Onboarding');
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const initializeNotifications = async () => {
    try {
      // Initialize notification service
      const result = await notificationService.initialize();
      console.log('Notifications initialized:', result);

      // Listen for notifications received while app is running
      notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
        console.log('Notification received:', notification);
      });

      // Listen for user tapping on notifications
      responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
        console.log('Notification response:', response);
        handleNotificationResponse(response);
      });
    } catch (error) {
      console.error('Error initializing notifications:', error);
    }
  };

  const handleNotificationResponse = async (response) => {
    try {
      const result = await notificationService.handleNotificationResponse(response);
      
      if (result.shouldNavigate && navigationRef.current) {
        // Navigate to the specified screen
        navigationRef.current.navigate(result.screen, result.params);
      }
    } catch (error) {
      console.error('Error handling notification response:', error);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Ionicons name="heart" size={50} color={colors.bloomPink} />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer ref={navigationRef}>
      <StatusBar style="auto" />
      <Stack.Navigator
        initialRouteName={initialRoute}
        screenOptions={{
          headerStyle: {
            backgroundColor: colors.surface,
          },
          headerTintColor: colors.textPrimary,
          headerTitleStyle: {
            fontWeight: '600',
            fontFamily: typography.body,
          },
          headerBackTitle: 'Back',
        }}
      >
        {/* Onboarding */}
        <Stack.Screen
          name="Onboarding"
          component={OnboardingScreen}
          options={{
            headerShown: false,
          }}
        />

        {/* Home */}
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={({ navigation }) => ({
            headerTitle: 'The PT Pregnancy Companion',
            headerLeft: null, // Remove back button on Home
            headerRight: () => (
              <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
                <Ionicons name="person-circle-outline" size={28} color={colors.bloomNavy} />
              </TouchableOpacity>
            ),
          })}
        />

        {/* Week View */}
        <Stack.Screen
          name="WeekView"
          component={WeekViewScreen}
          options={{
            headerTitle: 'This Week',
          }}
        />

        {/* Pain Relief */}
        <Stack.Screen
          name="PainRelief"
          component={PainReliefScreen}
          options={{
            headerTitle: 'Pain Relief',
          }}
        />

        {/* Daily Tips */}
        <Stack.Screen
          name="DailyTips"
          component={DailyTipsScreen}
          options={{
            headerTitle: 'Daily Tips',
          }}
        />

        {/* Workout History */}
        <Stack.Screen
          name="WorkoutHistory"
          component={WorkoutHistoryScreen}
          options={{
            headerTitle: 'Workout History',
          }}
        />

        {/* Profile */}
        <Stack.Screen
          name="Profile"
          component={ProfileScreen}
          options={{
            headerShown: false,
            presentation: 'modal',
          }}
        />

        {/* Postpartum */}
        <Stack.Screen
          name="Postpartum"
          component={PostpartumScreen}
          options={{
            headerShown: false,
          }}
        />

        {/* Subscription */}
        <Stack.Screen
          name="Subscription"
          component={SubscriptionScreen}
          options={{
            headerShown: false,
            presentation: 'modal',
          }}
        />

        {/* Pre-Workout Checkin */}
        <Stack.Screen
          name="PreWorkout"
          component={PreWorkoutCheckin}
          options={{
            headerTitle: 'Prepare for Workout',
          }}
        />

        {/* Workout */}
        <Stack.Screen
          name="Workout"
          component={WorkoutScreen}
          options={{
            headerTitle: 'Workout',
          }}
        />

        {/* Exercise Detail */}
        <Stack.Screen
          name="ExerciseDetail"
          component={ExerciseDetailScreen}
          options={{
            headerTitle: 'Exercise Details',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  loadingText: {
    marginTop: spacing[4],
    fontSize: typography.sizes.base,
    color: colors.textSecondary,
    fontFamily: typography.body,
  },
});
