import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { trackWorkoutSession, getUserWorkoutHistory, getWorkoutStatistics } from '../services/workoutHistory';
import { saveUser, getUser } from '../services/supabase';

// BloomPT Theme
import theme from '../theme';
const { colors, typography, spacing, borderRadius, shadows } = theme;

const WorkoutHistoryScreen = () => {
  const navigation = useNavigation();
  const [workouts, setWorkouts] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const user = await getUser();
      if (user) {
        const historyResult = await getUserWorkoutHistory(10);
        setWorkouts(historyResult.data);

        const statsResult = await getWorkoutStatistics();
        setStats(statsResult.data);
      }
    } catch (error) {
      console.error('Error loading workout history:', error);
      Alert.alert('Error', 'Failed to load workout history');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    loadData();
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }
  };

  const getWeekday = (dateString) => {
    const date = new Date(dateString);
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[date.getDay()];
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Workout History</Text>
        <TouchableOpacity onPress={handleRefresh} style={styles.refreshButton}>
          <Ionicons name="refresh" size={24} color={colors.bloomNavy} />
        </TouchableOpacity>
      </View>

      {loading && workouts.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.bloomNavy} />
          <Text style={styles.loadingText}>Loading your workout history...</Text>
        </View>
      ) : (
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.contentContainer}>
          {/* Statistics */}
          {stats && (
            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <View style={[styles.statIconContainer, { backgroundColor: colors.pink[100] }]}>
                  <Ionicons name="fitness" size={24} color={colors.bloomNavy} />
                </View>
                <Text style={styles.statValue}>{stats.totalWorkouts}</Text>
                <Text style={styles.statLabel}>Total Workouts</Text>
              </View>
              <View style={styles.statItem}>
                <View style={[styles.statIconContainer, { backgroundColor: colors.mint[100] }]}>
                  <Ionicons name="calendar" size={24} color={colors.bloomMint} />
                </View>
                <Text style={styles.statValue}>{stats.recentWorkouts}</Text>
                <Text style={styles.statLabel}>This Week</Text>
              </View>
              <View style={styles.statItem}>
                <View style={[styles.statIconContainer, { backgroundColor: colors.lavender[100] }]}>
                  <Ionicons name="flame" size={24} color={colors.bloomLavender} />
                </View>
                <Text style={styles.statValue}>{stats.streak}</Text>
                <Text style={styles.statLabel}>Day Streak</Text>
              </View>
            </View>
          )}

          {/* Empty State */}
          {workouts.length === 0 && !loading && (
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconContainer}>
                <Ionicons name="calendar-outline" size={64} color={colors.neutral[300]} />
              </View>
              <Text style={styles.emptyTitle}>No workout history yet</Text>
              <Text style={styles.emptyText}>
                Complete your first workout to see it here
              </Text>
              <TouchableOpacity
                style={styles.startWorkoutButton}
                onPress={() => navigation.navigate('PreWorkout')}
              >
                <Ionicons name="play-circle" size={20} color={colors.white} />
                <Text style={styles.startWorkoutText}>Start Workout</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Workout List */}
          {workouts.map((workout) => (
            <View key={workout.id} style={styles.workoutCard}>
              <View style={styles.workoutHeader}>
                <View>
                  <Text style={styles.workoutTitle}>
                    {workout.workout_data?.title || 'Prenatal Workout'}
                  </Text>
                  <Text style={styles.workoutDate}>
                    {formatDate(workout.completed_at)} • {getWeekday(workout.completed_at)}
                  </Text>
                </View>
                <View style={styles.completedBadge}>
                  <Ionicons name="checkmark-circle" size={24} color={colors.bloomMint} />
                </View>
              </View>
              <View style={styles.workoutMeta}>
                <View style={styles.metaItem}>
                  <Ionicons name="time-outline" size={18} color={colors.textSecondary} />
                  <Text style={styles.metaText}>
                    {workout.workout_data?.duration || '15'} min
                  </Text>
                </View>
                <View style={styles.metaItem}>
                  <Ionicons name="flash-outline" size={18} color={colors.textSecondary} />
                  <Text style={styles.metaText}>
                    Energy: {workout.workout_data?.energyLevel || 3}/5
                  </Text>
                </View>
              </View>
              <View style={styles.workoutExercises}>
                <Text style={styles.exercisesLabel}>Exercises completed:</Text>
                {workout.workout_data?.exercises?.slice(0, 3).map((ex, index) => (
                  <View key={ex.id || index} style={styles.exerciseItem}>
                    <View style={styles.exerciseDot} />
                    <Text style={styles.exerciseText}>{ex.title}</Text>
                  </View>
                ))}
                {workout.workout_data?.exercises?.length > 3 && (
                  <Text style={styles.moreExercises}>
                    +{workout.workout_data.exercises.length - 3} more
                  </Text>
                )}
              </View>
            </View>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral[200],
  },
  backButton: {
    padding: spacing[2],
  },
  headerTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '700',
    color: colors.textPrimary,
    fontFamily: typography.body,
  },
  refreshButton: {
    padding: spacing[2],
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: spacing[4],
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing[6] * 2,
  },
  loadingText: {
    marginTop: spacing[4],
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    fontFamily: typography.body,
  },
  statsContainer: {
    flexDirection: 'row',
    marginBottom: spacing[6],
    gap: spacing[3],
  },
  statItem: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    alignItems: 'center',
    ...shadows.sm,
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing[2],
  },
  statValue: {
    fontSize: typography.sizes['2xl'],
    fontWeight: '700',
    color: colors.textPrimary,
    fontFamily: typography.display,
  },
  statLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    marginTop: spacing[1],
    fontFamily: typography.body,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing[6] * 2,
  },
  emptyIconContainer: {
    marginBottom: spacing[4],
  },
  emptyTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.textPrimary,
    marginTop: spacing[4],
    fontFamily: typography.body,
  },
  emptyText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginTop: spacing[2],
    fontFamily: typography.body,
  },
  startWorkoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bloomNavy,
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[5],
    borderRadius: borderRadius.full,
    marginTop: spacing[5],
    ...shadows.md,
  },
  startWorkoutText: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.white,
    marginLeft: spacing[2],
    fontFamily: typography.body,
  },
  workoutCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    marginBottom: spacing[3],
    ...shadows.sm,
  },
  workoutHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing[3],
  },
  workoutTitle: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.textPrimary,
    fontFamily: typography.body,
  },
  workoutDate: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginTop: spacing[1],
    fontFamily: typography.body,
  },
  completedBadge: {
    padding: spacing[1],
  },
  workoutMeta: {
    flexDirection: 'row',
    marginBottom: spacing[3],
    gap: spacing[4],
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  metaText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    fontFamily: typography.body,
  },
  workoutExercises: {
    borderTopWidth: 1,
    borderTopColor: colors.neutral[100],
    paddingTop: spacing[3],
  },
  exercisesLabel: {
    fontSize: typography.sizes.xs,
    color: colors.bloomNavy,
    fontWeight: '600',
    marginBottom: spacing[2],
    fontFamily: typography.body,
  },
  exerciseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing[2],
  },
  exerciseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.bloomMint,
    marginRight: spacing[2],
  },
  exerciseText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    fontFamily: typography.body,
  },
  moreExercises: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
    fontStyle: 'italic',
    marginTop: spacing[1],
    fontFamily: typography.body,
  },
});

export default WorkoutHistoryScreen;
