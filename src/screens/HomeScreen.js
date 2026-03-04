import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

// BloomPT Theme
import theme from '../theme';
const { colors, typography, spacing, borderRadius, shadows } = theme;

// Supabase
import { getUserProfile, signOut, onAuthStateChange } from '../services/supabase';

export default function HomeScreen({ navigation }) {
  const [user, setUser] = useState(null);
  const [currentWeek, setCurrentWeek] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    console.log('=== HOMESCREEN MOUNTED ===');
    loadUser();
    
    const { data: { subscription } } = onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        navigation.reset({
          index: 0,
          routes: [{ name: 'Onboarding' }],
        });
      }
    });
    
    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  const loadUser = async () => {
    console.log('Loading user...');
    try {
      const { data: profile, error: profileError } = await getUserProfile();
      
      if (profile) {
        console.log('Got Supabase profile:', profile);
        setUser({
          name: profile.first_name,
          email: profile.email,
          fitness_level: profile.fitness_level,
          goals: profile.goals,
        });
        setCurrentWeek(profile.current_week || 1);
      } else {
        console.log('No Supabase profile, trying AsyncStorage...');
        const storedUser = await AsyncStorage.getItem('user');
        console.log('Got stored user:', storedUser ? 'yes' : 'no');
        if (storedUser) {
          const userData = JSON.parse(storedUser);
          console.log('User data:', userData);
          setUser(userData);
          setCurrentWeek(userData.current_week || 1);
        }
      }
    } catch (error) {
      console.error('Load error:', error);
      setError(error.message);
    } finally {
      setLoading(false);
      console.log('Done loading');
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      await AsyncStorage.removeItem('user');
      navigation.reset({
        index: 0,
        routes: [{ name: 'Onboarding' }],
      });
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Error: {error}</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Ionicons name="heart" size={50} color={colors.bloomPink} />
          <Text style={styles.loadingText}>Loading your profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const quickActions = [
    {
      id: 'workout',
      title: 'Start Workout',
      description: 'Quick workout for today',
      icon: 'barbell',
      color: colors.bloomPink,
      onPress: () => navigation.navigate('PreWorkout'),
    },
    {
      id: 'week',
      title: 'This Week',
      description: `Week ${currentWeek} details`,
      icon: 'calendar',
      color: colors.bloomMint,
      onPress: () => navigation.navigate('WeekView'),
    },
    {
      id: 'history',
      title: 'Workout History',
      description: 'View your past workouts',
      icon: 'time',
      color: colors.bloomLavender,
      onPress: () => navigation.navigate('WorkoutHistory'),
    },
    {
      id: 'pain',
      title: 'Pain Relief',
      description: 'Quick relief exercises',
      icon: 'medkit',
      color: colors.bloomPink,
      onPress: () => navigation.navigate('PainRelief'),
    },
    {
      id: 'tips',
      title: 'Daily Tips',
      description: 'Pregnancy wellness tips',
      icon: 'bulb',
      color: colors.bloomMint,
      onPress: () => navigation.navigate('DailyTips'),
    },
    {
      id: 'postpartum',
      title: 'Postpartum',
      description: '12-week recovery program',
      icon: 'heart',
      color: colors.bloomLavender,
      onPress: () => navigation.navigate('Postpartum'),
    },
  ];

  const thisWeekInfo = {
    title: `Week ${currentWeek}`,
    description: getWeekDescription(currentWeek),
    bodyChanges: getBodyChanges(currentWeek),
    symptoms: getSymptoms(currentWeek),
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="default" />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Welcome back,</Text>
            <Text style={styles.userName}>{user?.name || 'Mom-to-be'}!</Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity>
              <Ionicons name="notifications-outline" size={26} color={colors.bloomNavy} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Current Week Banner */}
        <View style={styles.weekBanner}>
          <View style={styles.weekBannerLeft}>
            <Ionicons name="calendar" size={28} color={colors.white} />
            <View style={styles.weekInfo}>
              <Text style={styles.weekNumber}>{currentWeek}</Text>
              <Text style={styles.weekText}>of 42 weeks</Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.viewDetailsButton}
            onPress={() => navigation.navigate('WeekView')}
          >
            <Text style={styles.viewDetailsButtonText}>View Details</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.white} />
          </TouchableOpacity>
        </View>

        {/* This Week Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>This Week</Text>
          
          <View style={styles.infoCard}>
            <View style={[styles.infoIconCircle, { backgroundColor: colors.pink[100] }]}>
              <Ionicons name="calendar" size={20} color={colors.bloomPink} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>{thisWeekInfo.title}</Text>
              <Text style={styles.infoDescription}>{thisWeekInfo.description}</Text>
            </View>
          </View>
          
          {thisWeekInfo.bodyChanges && (
            <View style={styles.infoCard}>
              <View style={[styles.infoIconCircle, { backgroundColor: colors.mint[100] }]}>
                <Ionicons name="body" size={20} color={colors.bloomMint} />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoTitle}>Body Changes</Text>
                <Text style={styles.infoDescription}>{thisWeekInfo.bodyChanges}</Text>
              </View>
            </View>
          )}
        </View>

        {/* Recommended Workout */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recommended for You</Text>
          <TouchableOpacity
            style={styles.recommendedCard}
            onPress={() => navigation.navigate('PreWorkout')}
          >
            <View style={[styles.recommendedIconCircle, { backgroundColor: colors.pink[100] }]}>
              <Ionicons name="barbell" size={28} color={colors.bloomPink} />
            </View>
            <View style={styles.recommendedInfo}>
              <Text style={styles.recommendedTitle}>Today's Workout</Text>
              <Text style={styles.recommendedDuration}>15-20 minutes</Text>
              <Text style={styles.recommendedFocus}>
                Focus: {getFocusForWeek(currentWeek)}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={22} color={colors.neutral[300]} />
          </TouchableOpacity>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActionsGrid}>
            {quickActions.map((action) => (
              <TouchableOpacity
                key={action.id}
                style={styles.quickAction}
                onPress={action.onPress}
              >
                <View style={[styles.quickActionIconCircle, { backgroundColor: action.color + '20' }]}>
                  <Ionicons name={action.icon} size={22} color={action.color} />
                </View>
                <Text style={styles.quickActionTitle}>{action.title}</Text>
                <Text style={styles.quickActionDescription}>
                  {action.description}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Bottom Spacer */}
        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

function getWeekDescription(week) {
  const descriptions = {
    1: "Your body is preparing for pregnancy. Focus on gentle movement.",
    2: "Hormones are changing. Take it slow and listen to your body.",
    3: "Early pregnancy symptoms may start. Rest when needed.",
    4: "First trimester ending. Stay active with low-impact exercises.",
    5: "Second trimester begins! Energy levels may improve.",
    6: "Your bump is becoming more noticeable. Adjust movements.",
    7: "Mid-pregnancy energy boost. Try moderate intensity workouts.",
    8: "Third trimester preparation. Focus on strength and stability.",
    9: "Baby is growing! Modify exercises to accommodate.",
    10: "Final stretch of pregnancy. Focus on comfort and preparation.",
    11: "Your due date is approaching. Reduce intensity.",
    12: "End of pregnancy. Prepare for labor and postpartum recovery.",
  };
  return descriptions[week] || "Continue your pregnancy journey with care.";
}

function getBodyChanges(week) {
  const changes = {
    1: "Hormones starting to shift.",
    2: "Early pregnancy changes begin.",
    3: "Possible morning sickness.",
    4: "First trimester concludes.",
    5: "Second trimester starts.",
    6: "Bump becoming visible.",
    7: "Energy levels may increase.",
    8: "Third trimester preparation.",
    9: "Growth slows but body adjusts.",
    10: "Final weeks of pregnancy.",
    11: "Due date nears.",
    12: "Pregnancy complete. Postpartum focus.",
  };
  return changes[week] || "Your body is adapting to each week.";
}

function getSymptoms(week) {
  const symptoms = {
    1: "Fatigue, nausea",
    2: "Breast tenderness",
    3: "Food cravings",
    4: "Mood swings",
    5: "Energy boost",
    6: "Stretch marks risk",
    7: "Heartburn",
    8: "Back pain",
    9: "Braxton Hicks",
    10: "Swelling",
    11: "Difficulty breathing",
    12: "Pelvic pressure",
  };
  return symptoms[week] || "Monitor your body's changes.";
}

function getFocusForWeek(week) {
  const focuses = {
    1: "Gentle stretching",
    2: "Breathing exercises",
    3: "Walking",
    4: "Prenatal yoga",
    5: "Strength training",
    6: "Cardio modifications",
    7: "Core stabilization",
    8: "Balance exercises",
    9: "Mobility focus",
    10: "Comfort focus",
    11: "Rest and preparation",
    12: "Pelvic floor prep",
  };
  return focuses[week] || "Low-impact movements";
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: spacing[4],
    fontSize: typography.sizes.base,
    color: colors.textSecondary,
    fontFamily: typography.body,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing[5],
  },
  errorText: {
    fontSize: typography.sizes.base,
    color: colors.textPrimary,
    fontFamily: typography.body,
  },
  scrollContent: {
    paddingBottom: spacing[8],
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing[5],
    backgroundColor: colors.surface,
  },
  greeting: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    fontFamily: typography.body,
  },
  userName: {
    fontSize: typography.sizes.xl,
    fontWeight: '700',
    color: colors.textPrimary,
    fontFamily: typography.display,
  },
  headerRight: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.pink[50],
    justifyContent: 'center',
    alignItems: 'center',
  },
  weekBanner: {
    margin: spacing[4],
    backgroundColor: colors.bloomNavy,
    borderRadius: borderRadius.xl,
    padding: spacing[5],
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    ...shadows.md,
  },
  weekBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[4],
  },
  weekInfo: {
    flexDirection: 'column',
  },
  weekNumber: {
    fontSize: typography.sizes['3xl'],
    fontWeight: '700',
    color: colors.white,
    fontFamily: typography.display,
  },
  weekText: {
    fontSize: typography.sizes.sm,
    color: colors.navy[100],
    fontFamily: typography.body,
  },
  viewDetailsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.navy[400],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2] + 2,
    borderRadius: borderRadius.full,
  },
  viewDetailsButtonText: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.white,
    marginRight: spacing[1],
    fontFamily: typography.body,
  },
  section: {
    paddingHorizontal: spacing[4],
    marginTop: spacing[6],
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing[4],
    fontFamily: typography.body,
  },
  infoCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing[4],
    marginBottom: spacing[3],
    flexDirection: 'row',
    alignItems: 'flex-start',
    ...shadows.sm,
  },
  infoIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing[3],
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing[1],
    fontFamily: typography.body,
  },
  infoDescription: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 20,
    fontFamily: typography.body,
  },
  recommendedCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing[4],
    flexDirection: 'row',
    alignItems: 'center',
    ...shadows.sm,
  },
  recommendedIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing[4],
  },
  recommendedInfo: {
    flex: 1,
  },
  recommendedTitle: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing[1],
    fontFamily: typography.body,
  },
  recommendedDuration: {
    fontSize: typography.sizes.sm,
    color: colors.bloomPink,
    fontWeight: '600',
    marginBottom: spacing[1],
    fontFamily: typography.body,
  },
  recommendedFocus: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    fontFamily: typography.body,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[3],
  },
  quickAction: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing[4],
    alignItems: 'center',
    ...shadows.sm,
  },
  quickActionIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing[3],
  },
  quickActionTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing[1],
    textAlign: 'center',
    fontFamily: typography.body,
  },
  quickActionDescription: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    textAlign: 'center',
    fontFamily: typography.body,
  },
  bottomSpacer: {
    height: spacing[8],
  },
});
