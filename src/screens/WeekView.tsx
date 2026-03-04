import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { supabase, dbHelpers } from '../../lib/supabase';

const { width, height } = Dimensions.get('window');

interface WeeklyContent {
  id: string;
  week_number: number;
  title: string;
  body_changes: string;
  common_symptoms: string[];
  red_flags: string[];
  movement_tip: string;
  video_url?: string;
  estimated_read_time?: number;
}

interface RecommendedWorkout {
  id: string;
  title: string;
  duration_minutes: number;
  difficulty: string;
  focus_areas: string[];
}

export default function WeekView() {
  const router = useRouter();
  const [currentWeek, setCurrentWeek] = useState<number>(0);
  const [weeklyContent, setWeeklyContent] = useState<WeeklyContent | null>(null);
  const [recommendedWorkout, setRecommendedWorkout] = useState<RecommendedWorkout | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [trimester, setTrimester] = useState<number>(1);

  // Load user profile to get current week and trimester
  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        const { data: profile, error } = await dbHelpers.getUserProfile(user.id);

        if (error) {
          console.error('Error loading user profile:', error);
          return;
        }

        if (profile) {
          setCurrentWeek(profile.current_week || 1);
          setTrimester(profile.fitness_level ? 1 : 0); // Default to 1st trimester
        }
      }
    } catch (error) {
      console.error('Error in loadUserProfile:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadWeekContent = async (week: number) => {
    try {
      const { data, error } = await dbHelpers.getWeeklyContent(week);

      if (error) {
        console.error('Error loading weekly content:', error);
        return;
      }

      setWeeklyContent(data);
    } catch (error) {
      console.error('Error in loadWeekContent:', error);
    }
  };

  const loadRecommendedWorkout = async (week: number) => {
    try {
      const { data, error } = await dbHelpers.getWorkoutsForWeek(week, trimester);

      if (error) {
        console.error('Error loading workouts:', error);
        return;
      }

      // Select a recommended workout (first one for now)
      if (data && data.length > 0) {
        setRecommendedWorkout(data[0]);
      }
    } catch (error) {
      console.error('Error in loadRecommendedWorkout:', error);
    }
  };

  const refreshData = async () => {
    setRefreshing(true);
    await loadWeekContent(currentWeek);
    await loadRecommendedWorkout(currentWeek);
    setRefreshing(false);
  };

  useEffect(() => {
    if (currentWeek > 0) {
      loadWeekContent(currentWeek);
      loadRecommendedWorkout(currentWeek);
    }
  }, [currentWeek, trimester]);

  const getTrimesterLabel = (trimester: number) => {
    switch (trimester) {
      case 1: return 'First Trimester';
      case 2: return 'Second Trimester';
      case 3: return 'Third Trimester';
      case 4: return 'Postpartum';
      default: return 'Pregnancy';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return '#4CAF50';
      case 'moderate': return '#FF9800';
      case 'hard': return '#F44336';
      default: return '#9E9E9E';
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FFB6C1" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refreshData} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerWeek}>{currentWeek}</Text>
          <Text style={styles.headerLabel}>of 52</Text>
        </View>

        {/* Trimester Banner */}
        <View style={styles.trimesterBanner}>
          <Text style={styles.trimesterText}>{getTrimesterLabel(trimester)}</Text>
        </View>

        {/* Body Changes Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>What's Happening to Your Body</Text>
          {weeklyContent?.body_changes ? (
            <Text style={styles.bodyChangesText}>{weeklyContent.body_changes}</Text>
          ) : (
            <Text style={styles.placeholderText}>Week {currentWeek} body changes coming soon...</Text>
          )}
        </View>

        {/* Symptoms Section */}
        {weeklyContent?.common_symptoms && weeklyContent.common_symptoms.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Common Symptoms</Text>
            {weeklyContent.common_symptoms.map((symptom, index) => (
              <View key={index} style={styles.symptomItem}>
                <Text style={styles.symptomText}>{symptom}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Red Flags Section */}
        {weeklyContent?.red_flags && weeklyContent.red_flags.length > 0 && (
          <View style={styles.redFlagsSection}>
            <Text style={styles.sectionTitle}>⚠️ Red Flags</Text>
            {weeklyContent.red_flags.map((flag, index) => (
              <View key={index} style={styles.redFlagItem}>
                <Text style={styles.redFlagText}>{flag}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Movement Tip Section */}
        {weeklyContent?.movement_tip && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>💡 Movement Tip of the Week</Text>
            <View style={styles.tipContainer}>
              <Text style={styles.tipText}>{weeklyContent.movement_tip}</Text>
            </View>
          </View>
        )}

        {/* Video Section */}
        {weeklyContent?.video_url && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Video Education</Text>
            <TouchableOpacity style={styles.videoContainer}>
              <View style={styles.videoPlaceholder}>
                <Text style={styles.videoPlaceholderText}>▶ Video</Text>
              </View>
            </TouchableOpacity>
          </View>
        )}

        {/* Recommended Workout Section */}
        {recommendedWorkout && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recommended Workout</Text>
            <TouchableOpacity
              style={styles.workoutCard}
              onPress={() => router.push(`/workout/${recommendedWorkout.id}`)}
            >
              <View style={styles.workoutHeader}>
                <Text style={styles.workoutTitle}>{recommendedWorkout.title}</Text>
                <View style={[
                  styles.difficultyBadge,
                  { backgroundColor: getDifficultyColor(recommendedWorkout.difficulty) }
                ]}>
                  <Text style={styles.difficultyText}>
                    {recommendedWorkout.difficulty.charAt(0).toUpperCase() + recommendedWorkout.difficulty.slice(1)}
                  </Text>
                </View>
              </View>

              <View style={styles.workoutInfo}>
                <View style={styles.workoutInfoItem}>
                  <Text style={styles.workoutInfoLabel}>Duration:</Text>
                  <Text style={styles.workoutInfoValue}>{recommendedWorkout.duration_minutes} min</Text>
                </View>
                <View style={styles.workoutInfoItem}>
                  <Text style={styles.workoutInfoLabel}>Focus:</Text>
                  <Text style={styles.workoutInfoValue}>
                    {recommendedWorkout.focus_areas.slice(0, 2).join(', ')}
                  </Text>
                </View>
              </View>

              <Text style={styles.workoutDescription}>
                Tap to start your recommended workout for week {currentWeek}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Daily Tips Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📌 Daily Tips</Text>
          <Text style={styles.placeholderText}>Tips coming soon...</Text>
        </View>

        {/* Spacer */}
        <View style={styles.spacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF7F5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FAF7F5',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#FFF5F7',
  },
  headerWeek: {
    fontSize: 72,
    fontWeight: 'bold',
    color: '#FF6B8B',
    lineHeight: 80,
  },
  headerLabel: {
    fontSize: 18,
    color: '#FF6B8B',
    marginTop: -5,
  },
  trimesterBanner: {
    backgroundColor: '#FF6B8B',
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    marginTop: 8,
  },
  trimesterText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
  },
  section: {
    padding: 20,
    backgroundColor: '#FAF7F5',
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2D2D2D',
    marginBottom: 16,
  },
  bodyChangesText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#555555',
  },
  placeholderText: {
    fontSize: 14,
    color: '#AAAAAA',
    fontStyle: 'italic',
  },
  symptomItem: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#FFB6C1',
  },
  symptomText: {
    fontSize: 15,
    color: '#444444',
  },
  redFlagsSection: {
    marginTop: 8,
  },
  redFlagItem: {
    backgroundColor: '#FFF0F0',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#FF6B8B',
  },
  redFlagText: {
    fontSize: 15,
    color: '#CC4444',
    fontWeight: '500',
  },
  tipContainer: {
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#FFB6C1',
  },
  tipText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#555555',
    fontStyle: 'italic',
  },
  videoContainer: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#FFB6C1',
  },
  videoPlaceholder: {
    width: width - 40,
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFF0F5',
  },
  videoPlaceholderText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FF6B8B',
  },
  workoutCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 2,
    borderColor: '#FFB6C1',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  workoutHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  workoutTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2D2D2D',
    flex: 1,
  },
  difficultyBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  difficultyText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  workoutInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  workoutInfoItem: {
    flex: 1,
    alignItems: 'center',
  },
  workoutInfoLabel: {
    fontSize: 12,
    color: '#999999',
    marginBottom: 4,
  },
  workoutInfoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D2D2D',
  },
  workoutDescription: {
    fontSize: 14,
    color: '#666666',
    textAlign: 'center',
  },
  spacer: {
    height: 40,
  },
});