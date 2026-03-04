import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

// BloomPT Theme
import theme from '../theme';
const { colors, typography, spacing, borderRadius, shadows } = theme;

const { width } = Dimensions.get('window');

const PAIN_RELIEF_EXERCISES = [
  {
    id: 'lower-back-1',
    title: 'Cat-Cow Stretch',
    bodyPart: 'Lower Back',
    duration: '2 min',
    description: 'Gentle spinal movement to relieve lower back tension',
    icon: '🧘‍♀️',
    color: colors.bloomPink,
  },
  {
    id: 'lower-back-2',
    title: 'Pelvic Tilts',
    bodyPart: 'Lower Back',
    duration: '1 min',
    description: 'Strengthen core and reduce back strain',
    icon: '💪',
    color: colors.bloomPink,
  },
  {
    id: 'hip-1',
    title: 'Hip Flexor Stretch',
    bodyPart: 'Hips',
    duration: '2 min',
    description: 'Release tight hips from pregnancy changes',
    icon: '🦵',
    color: colors.bloomMint,
  },
  {
    id: 'hip-2',
    title: 'Butterfly Stretch',
    bodyPart: 'Hips',
    duration: '2 min',
    description: 'Open hips gently and improve flexibility',
    icon: '🦋',
    color: colors.bloomMint,
  },
  {
    id: 'shoulder-1',
    title: 'Shoulder Rolls',
    bodyPart: 'Shoulders',
    duration: '1 min',
    description: 'Release tension from carrying extra weight',
    icon: '💆‍♀️',
    color: colors.bloomLavender,
  },
  {
    id: 'shoulder-2',
    title: 'Neck Stretches',
    bodyPart: 'Neck',
    duration: '1 min',
    description: 'Gentle neck movements to relieve tension',
    icon: '🗣️',
    color: colors.bloomLavender,
  },
  {
    id: 'feet-1',
    title: 'Foot Circles',
    bodyPart: 'Feet',
    duration: '1 min',
    description: 'Reduce swelling and improve circulation',
    icon: '👣',
    color: colors.warning,
  },
  {
    id: 'feet-2',
    title: 'Calf Stretches',
    bodyPart: 'Legs',
    duration: '1 min',
    description: 'Prevent leg cramps and improve circulation',
    icon: '🦶',
    color: colors.neutral[500],
  },
];

const PainReliefScreen = ({ navigation }) => {
  const [currentWeek, setCurrentWeek] = useState(20);
  const [selectedBodyPart, setSelectedBodyPart] = useState('all');

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const storedUser = await AsyncStorage.getItem('user');
      if (storedUser) {
        const userData = JSON.parse(storedUser);
        setCurrentWeek(userData.current_week || 20);
      }
    } catch (error) {
      console.error('Error loading user:', error);
    }
  };

  const bodyParts = ['all', 'Lower Back', 'Hips', 'Shoulders', 'Neck', 'Feet', 'Legs'];

  const filteredExercises = selectedBodyPart === 'all' 
    ? PAIN_RELIEF_EXERCISES 
    : PAIN_RELIEF_EXERCISES.filter(ex => ex.bodyPart === selectedBodyPart);

  const handleExercisePress = (exercise) => {
    navigation.navigate('Workout', { 
      workout: { 
        id: exercise.id,
        title: exercise.title,
        duration: exercise.duration,
        type: 'pain-relief'
      } 
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Pain Relief</Text>
        <Text style={styles.headerSubtitle}>Gentle exercises to feel better</Text>
      </View>

      {/* Body Part Filter */}
      <View style={styles.filterContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {bodyParts.map((part) => (
            <TouchableOpacity
              key={part}
              style={[
                styles.filterButton,
                selectedBodyPart === part && styles.filterButtonActive,
              ]}
              onPress={() => setSelectedBodyPart(part)}
            >
              <Text
                style={[
                  styles.filterText,
                  selectedBodyPart === part && styles.filterTextActive,
                ]}
              >
                {part === 'all' ? 'All Areas' : part}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Exercise List */}
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.contentContainer}>
        <Text style={styles.sectionTitle}>
          {filteredExercises.length} exercise{filteredExercises.length !== 1 ? 's' : ''} found
        </Text>

        <View style={styles.exerciseGrid}>
          {filteredExercises.map((exercise) => (
            <TouchableOpacity
              key={exercise.id}
              style={styles.exerciseCard}
              onPress={() => handleExercisePress(exercise)}
              activeOpacity={0.7}
            >
              <View style={[styles.iconContainer, { backgroundColor: exercise.color + '20' }]}>
                <Text style={styles.exerciseIcon}>{exercise.icon}</Text>
              </View>
              <View style={styles.exerciseContent}>
                <Text style={styles.exerciseTitle}>{exercise.title}</Text>
                <Text style={styles.exerciseBodyPart}>{exercise.bodyPart}</Text>
                <View style={styles.exerciseMeta}>
                  <Ionicons name="time-outline" size={14} color={colors.textSecondary} />
                  <Text style={styles.exerciseDuration}>{exercise.duration}</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={24} color={colors.neutral[300]} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Tips Section */}
        <View style={styles.tipsCard}>
          <View style={styles.tipsHeader}>
            <Ionicons name="bulb" size={24} color={colors.warning} />
            <Text style={styles.tipsTitle}>Quick Tips</Text>
          </View>
          <View style={styles.tipItem}>
            <Ionicons name="checkmark-circle" size={16} color={colors.bloomMint} />
            <Text style={styles.tipText}>Apply heat before stretching</Text>
          </View>
          <View style={styles.tipItem}>
            <Ionicons name="checkmark-circle" size={16} color={colors.bloomMint} />
            <Text style={styles.tipText}>Move slowly and gently</Text>
          </View>
          <View style={styles.tipItem}>
            <Ionicons name="checkmark-circle" size={16} color={colors.bloomMint} />
            <Text style={styles.tipText}>Never force a stretch</Text>
          </View>
          <View style={styles.tipItem}>
            <Ionicons name="checkmark-circle" size={16} color={colors.bloomMint} />
            <Text style={styles.tipText}>Breathe deeply throughout</Text>
          </View>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    backgroundColor: colors.surface,
    padding: spacing[5],
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral[200],
  },
  headerTitle: {
    fontSize: typography.sizes['2xl'],
    fontWeight: '700',
    color: colors.textPrimary,
    fontFamily: typography.display,
  },
  headerSubtitle: {
    fontSize: typography.sizes.base,
    color: colors.textSecondary,
    marginTop: spacing[1],
    fontFamily: typography.body,
  },
  filterContainer: {
    backgroundColor: colors.surface,
    paddingVertical: spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral[200],
  },
  filterButton: {
    paddingHorizontal: spacing[5],
    paddingVertical: spacing[2] + 2,
    marginHorizontal: spacing[1] + 2,
    backgroundColor: colors.neutral[100],
    borderRadius: borderRadius.full,
  },
  filterButtonActive: {
    backgroundColor: colors.bloomNavy,
  },
  filterText: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.textSecondary,
    fontFamily: typography.body,
  },
  filterTextActive: {
    color: colors.white,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: spacing[4],
  },
  sectionTitle: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: spacing[4],
    fontFamily: typography.body,
  },
  exerciseGrid: {
    gap: spacing[3],
  },
  exerciseCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    flexDirection: 'row',
    alignItems: 'center',
    ...shadows.sm,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing[4],
  },
  exerciseIcon: {
    fontSize: 30,
  },
  exerciseContent: {
    flex: 1,
  },
  exerciseTitle: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing[1],
    fontFamily: typography.body,
  },
  exerciseBodyPart: {
    fontSize: typography.sizes.sm,
    color: colors.bloomNavy,
    fontWeight: '500',
    marginBottom: spacing[1],
    fontFamily: typography.body,
  },
  exerciseMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  exerciseDuration: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginLeft: spacing[1],
    fontFamily: typography.body,
  },
  tipsCard: {
    backgroundColor: colors.neutral[50],
    borderRadius: borderRadius.lg,
    padding: spacing[5],
    marginTop: spacing[6],
    borderWidth: 1,
    borderColor: colors.neutral[200],
  },
  tipsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing[4],
  },
  tipsTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.textPrimary,
    marginLeft: spacing[2] + 2,
    fontFamily: typography.body,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing[2] + 2,
  },
  tipText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginLeft: spacing[2] + 2,
    fontFamily: typography.body,
  },
  bottomSpacer: {
    height: spacing[5] * 2,
  },
});

export default PainReliefScreen;
