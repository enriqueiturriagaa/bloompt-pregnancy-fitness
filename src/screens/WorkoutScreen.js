import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { trackWorkoutSession } from '../services/workoutHistory';
import SwapExerciseModal from '../components/SwapExerciseModal';

// BloomPT Theme
import theme from '../theme';
const { colors, typography, spacing, borderRadius, shadows } = theme;

const { width } = Dimensions.get('window');

// Prenatal-safe exercises with GIF URLs
const EXERCISE_DATABASE = [
  {
    id: 'neck-rolls',
    title: 'Neck Rolls',
    description: 'Gentle circular motions to release neck tension',
    difficulty: 'easy',
    duration: 60,
    equipment: [],
    category: 'Warm-up',
    gifUrl: 'https://media.giphy.com/media/3oriO04qxVReM5rJEA/giphy.gif',
    instructions: [
      'Sit or stand with relaxed shoulders',
      'Slowly roll head in circular motion',
      'Complete 5 circles each direction',
      'Keep movements slow and controlled'
    ]
  },
  {
    id: 'shoulder-rolls',
    title: 'Shoulder Rolls',
    description: 'Release shoulder tension and improve posture',
    difficulty: 'easy',
    duration: 60,
    equipment: [],
    category: 'Warm-up',
    gifUrl: 'https://media.giphy.com/media/UqZ4imFIoljlr5O2sM/giphy.gif',
    instructions: [
      'Stand tall with arms at sides',
      'Roll shoulders forward 10 times',
      'Roll shoulders backward 10 times',
      'Breathe deeply throughout'
    ]
  },
  {
    id: 'cat-cow-stretch',
    title: 'Cat-Cow Stretch',
    description: 'Gentle spine mobility for back relief',
    difficulty: 'easy',
    duration: 90,
    equipment: ['Yoga mat'],
    category: 'Mobility',
    gifUrl: 'https://media.giphy.com/media/3oriO04qxVReM5rJEA/giphy.gif',
    instructions: [
      'Start on hands and knees',
      'Arch back up like a cat (inhale)',
      'Drop belly down (exhale)',
      'Repeat 10 times slowly'
    ]
  },
  {
    id: 'bodyweight-squats',
    title: 'Bodyweight Squats',
    description: 'Strengthen legs and glutes safely',
    difficulty: 'moderate',
    duration: 120,
    equipment: [],
    category: 'Lower Body',
    gifUrl: 'https://media.giphy.com/media/xT8qAZcty5f0BEm2lO/giphy.gif',
    instructions: [
      'Stand with feet shoulder-width apart',
      'Lower into seated position',
      'Keep knees behind toes',
      'Press through heels to stand',
      'Complete 12-15 reps'
    ]
  },
  {
    id: 'wall-push-ups',
    title: 'Wall Push-Ups',
    description: 'Safe upper body strengthening',
    difficulty: 'moderate',
    duration: 90,
    equipment: ['Wall'],
    category: 'Upper Body',
    gifUrl: 'https://media.giphy.com/media/xUOwGdA2o7E4TPqPIU/giphy.gif',
    instructions: [
      'Stand arm-length from wall',
      'Place hands on wall at shoulder height',
      'Lower chest toward wall',
      'Push back to start',
      'Complete 10-12 reps'
    ]
  },
  {
    id: 'glute-bridges',
    title: 'Glute Bridges',
    description: 'Strengthen glutes and lower back',
    difficulty: 'easy',
    duration: 90,
    equipment: ['Yoga mat'],
    category: 'Lower Body',
    gifUrl: 'https://media.giphy.com/media/3oriO04qxVReM5rJEA/giphy.gif',
    instructions: [
      'Lie on back with knees bent',
      'Feet flat on floor hip-width apart',
      'Lift hips toward ceiling',
      'Squeeze glutes at top',
      'Lower slowly and repeat 12 times'
    ]
  },
  {
    id: 'standing-hip-flexor',
    title: 'Standing Hip Flexor Stretch',
    description: 'Release hip tension from pregnancy',
    difficulty: 'easy',
    duration: 60,
    equipment: [],
    category: 'Stretching',
    gifUrl: 'https://media.giphy.com/media/l0HlBO7eyXzSZkJri/giphy.gif',
    instructions: [
      'Stand with feet hip-width apart',
      'Step right foot back into lunge',
      'Lower back knee toward ground',
      'Hold 30 seconds each side',
      'Keep torso upright'
    ]
  },
  {
    id: 'pelvic-tilts',
    title: 'Pelvic Tilts',
    description: 'Strengthen core and relieve back pain',
    difficulty: 'easy',
    duration: 60,
    equipment: ['Yoga mat'],
    category: 'Core',
    gifUrl: 'https://media.giphy.com/media/3oriO04qxVReM5rJEA/giphy.gif',
    instructions: [
      'Lie on back with knees bent',
      'Flatten lower back into floor',
      'Hold for 5 seconds',
      'Release and repeat 10 times',
      'Breathe steadily throughout'
    ]
  }
];

const ExerciseItem = ({ exercise, order, isCompleted, onToggle, onPress, onSwap }) => {
  const getDifficultyColor = () => {
    switch (exercise.difficulty) {
      case 'easy': return colors.bloomMint;
      case 'moderate': return colors.warning;
      case 'hard': return colors.error;
      default: return colors.neutral[400];
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.exerciseCard,
        isCompleted && styles.exerciseCardCompleted,
      ]}
      onPress={() => onPress(exercise)}
      activeOpacity={0.7}
    >
      <View style={styles.exerciseHeader}>
        <View style={[
          styles.exerciseNumber,
          isCompleted && styles.exerciseNumberCompleted
        ]}>
          {isCompleted ? (
            <Ionicons name="checkmark" size={20} color={colors.white} />
          ) : (
            <Text style={styles.exerciseNumberText}>{order}</Text>
          )}
        </View>
        <View style={styles.exerciseInfo}>
          <Text style={[
            styles.exerciseTitle,
            isCompleted && styles.exerciseTitleCompleted
          ]}>
            {exercise.title}
          </Text>
          <View style={styles.exerciseMeta}>
            <View style={styles.exerciseDifficulty}>
              <View style={[styles.difficultyDot, { backgroundColor: getDifficultyColor() }]} />
              <Text style={styles.exerciseDifficultyText}>
                {exercise.difficulty}
              </Text>
            </View>
            <View style={styles.exerciseDuration}>
              <Ionicons name="time-outline" size={14} color={colors.textSecondary} />
              <Text style={styles.exerciseDurationText}>
                {Math.floor(exercise.duration / 60)} min
              </Text>
            </View>
          </View>
        </View>
        
        <TouchableOpacity
          style={[
            styles.completeButton,
            isCompleted && styles.completeButtonActive
          ]}
          onPress={(e) => {
            e.stopPropagation();
            onToggle(exercise.id);
          }}
        >
          <Ionicons 
            name={isCompleted ? "checkmark-circle" : "ellipse-outline"} 
            size={32} 
            color={isCompleted ? colors.bloomMint : colors.neutral[300]} 
          />
        </TouchableOpacity>
        
        {!isCompleted && (
          <TouchableOpacity
            style={styles.swapButton}
            onPress={(e) => {
              e.stopPropagation();
              onSwap(exercise);
            }}
          >
            <Ionicons name="swap-horizontal" size={22} color={colors.bloomNavy} />
          </TouchableOpacity>
        )}
      </View>
      
      {exercise.description && (
        <Text style={styles.exerciseDescription} numberOfLines={2}>
          {exercise.description}
        </Text>
      )}
      
      {exercise.equipment && exercise.equipment.length > 0 && (
        <View style={styles.equipmentTags}>
          {exercise.equipment.map((item, index) => (
            <View key={index} style={styles.equipmentTag}>
              <Text style={styles.equipmentTagText}>{item}</Text>
            </View>
          ))}
        </View>
      )}
    </TouchableOpacity>
  );
};

const WorkoutScreen = ({ route, navigation }) => {
  const { workout } = route.params;
  const [exercises, setExercises] = useState([]);
  const [completedExercises, setCompletedExercises] = useState([]);
  const [swapModalVisible, setSwapModalVisible] = useState(false);
  const [exerciseToSwap, setExerciseToSwap] = useState(null);

  useEffect(() => {
    loadExercises();
  }, [workout]);

  const loadExercises = () => {
    if (workout && workout.exercises && workout.exercises.length > 0) {
      setExercises(workout.exercises);
    } else {
      setExercises(EXERCISE_DATABASE);
    }
  };

  const toggleExerciseComplete = (exerciseId) => {
    setCompletedExercises(prev => {
      if (prev.includes(exerciseId)) {
        return prev.filter(id => id !== exerciseId);
      } else {
        return [...prev, exerciseId];
      }
    });
  };

  const handleExercisePress = (exercise) => {
    navigation.navigate('ExerciseDetail', { 
      exercise,
      onComplete: () => toggleExerciseComplete(exercise.id),
      isCompleted: completedExercises.includes(exercise.id)
    });
  };

  const handleSwapPress = (exercise) => {
    setExerciseToSwap(exercise);
    setSwapModalVisible(true);
  };

  const handleSwap = (oldExercise, newExercise) => {
    if (!newExercise) {
      setExercises(prev => prev.filter(ex => ex.id !== oldExercise.id));
      setCompletedExercises(prev => prev.filter(id => id !== oldExercise.id));
    } else {
      setExercises(prev => 
        prev.map(ex => ex.id === oldExercise.id ? newExercise : ex)
      );
      setCompletedExercises(prev => prev.filter(id => id !== oldExercise.id));
    }
    setSwapModalVisible(false);
    setExerciseToSwap(null);
  };

  const handleFinishWorkout = async () => {
    const completed = completedExercises.length;
    const total = exercises.length;

    const workoutData = {
      title: workout?.title || 'Prenatal Workout',
      duration: totalDuration,
      energyLevel: workout?.energyLevel || 3,
      exercises: exercises.map(ex => ({
        id: ex.id,
        title: ex.title,
        category: ex.category,
        duration: ex.duration
      })),
      completedExercises: completedExercises.length,
      totalExercises: total
    };

    try {
      const result = await trackWorkoutSession(workoutData, exercises.filter(ex => completedExercises.includes(ex.id)));
      console.log('Workout tracking result:', result);
    } catch (error) {
      console.error('Error tracking workout:', error);
    }

    Alert.alert(
      'Workout Complete! 🎉',
      `You completed ${completed} of ${total} exercises!\n\nGreat job staying active during your pregnancy!`,
      [
        {
          text: 'Done',
          onPress: () => navigation.navigate('Home'),
          style: 'default'
        }
      ]
    );
  };

  const totalDuration = exercises.reduce((acc, ex) => acc + (ex.duration || 0), 0);
  const completedCount = completedExercises.length;
  const progress = exercises.length > 0 ? (completedCount / exercises.length) * 100 : 0;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.workoutTitle}>{workout?.title || 'Prenatal Workout'}</Text>
          <Text style={styles.workoutDuration}>
            {workout?.duration || Math.floor(totalDuration / 60)} min • {completedCount}/{exercises.length} complete
          </Text>
        </View>
      </View>

      {/* Safety Notes */}
      {workout?.safetyNotes && workout.safetyNotes.length > 0 && (
        <View style={styles.safetyBanner}>
          <Ionicons name="shield-checkmark" size={20} color={colors.bloomMint} />
          <Text style={styles.safetyText}>{workout.safetyNotes[0]}</Text>
        </View>
      )}

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
        <Text style={styles.progressText}>{Math.round(progress)}%</Text>
      </View>

      {/* Exercise List */}
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.contentContainer}>
        <View style={styles.exerciseList}>
          {exercises.map((exercise, index) => (
            <ExerciseItem
              key={exercise.id}
              exercise={exercise}
              order={index + 1}
              isCompleted={completedExercises.includes(exercise.id)}
              onToggle={toggleExerciseComplete}
              onPress={handleExercisePress}
              onSwap={handleSwapPress}
            />
          ))}
        </View>
        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Finish Button */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={[
            styles.finishButton,
            completedCount === 0 && styles.finishButtonDisabled
          ]}
          onPress={handleFinishWorkout}
          disabled={completedCount === 0}
        >
          <Ionicons name="checkmark-circle" size={24} color={colors.white} />
          <Text style={styles.finishButtonText}>
            {completedCount === exercises.length ? 'Finish Workout' : `Complete (${completedCount}/${exercises.length})`}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Swap Modal */}
      <SwapExerciseModal
        visible={swapModalVisible}
        currentExercise={exerciseToSwap}
        onSwap={handleSwap}
        onClose={() => {
          setSwapModalVisible(false);
          setExerciseToSwap(null);
        }}
      />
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
    backgroundColor: colors.surface,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral[200],
  },
  backButton: {
    padding: spacing[2],
  },
  headerContent: {
    flex: 1,
    marginLeft: spacing[3],
  },
  workoutTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '700',
    color: colors.textPrimary,
    fontFamily: typography.body,
  },
  workoutDuration: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginTop: 2,
    fontFamily: typography.body,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral[200],
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: colors.neutral[200],
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.bloomMint,
    borderRadius: 4,
  },
  progressText: {
    marginLeft: spacing[3],
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.bloomMint,
    fontFamily: typography.body,
  },
  safetyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.mint[50],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: colors.mint[100],
  },
  safetyText: {
    flex: 1,
    marginLeft: spacing[2],
    fontSize: typography.sizes.sm,
    color: colors.mint[600],
    fontFamily: typography.body,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: spacing[4],
  },
  exerciseList: {
    gap: spacing[3],
  },
  exerciseCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    ...shadows.sm,
  },
  exerciseCardCompleted: {
    backgroundColor: colors.mint[50],
    borderColor: colors.bloomMint,
    borderWidth: 2,
  },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  exerciseNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.bloomNavy,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing[3],
  },
  exerciseNumberCompleted: {
    backgroundColor: colors.bloomMint,
  },
  exerciseNumberText: {
    color: colors.white,
    fontSize: typography.sizes.sm,
    fontWeight: '700',
    fontFamily: typography.body,
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseTitle: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.textPrimary,
    fontFamily: typography.body,
  },
  exerciseTitleCompleted: {
    color: colors.bloomMint,
  },
  exerciseMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing[1],
  },
  exerciseDifficulty: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: spacing[3],
  },
  difficultyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: spacing[1],
  },
  exerciseDifficultyText: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    fontFamily: typography.body,
  },
  exerciseDuration: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  exerciseDurationText: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    marginLeft: spacing[1],
    fontFamily: typography.body,
  },
  exerciseDescription: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginTop: spacing[2],
    lineHeight: 20,
    fontFamily: typography.body,
  },
  equipmentTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: spacing[2],
  },
  equipmentTag: {
    backgroundColor: colors.pink[50],
    paddingHorizontal: spacing[2] + 2,
    paddingVertical: spacing[1],
    borderRadius: borderRadius.full,
    marginRight: spacing[1] + 2,
    marginBottom: spacing[1] + 2,
  },
  equipmentTagText: {
    fontSize: typography.sizes.xs,
    color: colors.bloomNavy,
    fontFamily: typography.body,
  },
  completeButton: {
    padding: spacing[1],
  },
  swapButton: {
    padding: spacing[1] + 2,
    marginLeft: spacing[2],
    backgroundColor: colors.pink[50],
    borderRadius: borderRadius.md,
  },
  bottomSpacer: {
    height: 100,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.neutral[200],
  },
  finishButton: {
    backgroundColor: colors.bloomMint,
    paddingVertical: spacing[4],
    borderRadius: borderRadius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.md,
  },
  finishButtonDisabled: {
    backgroundColor: colors.neutral[300],
  },
  finishButtonText: {
    fontSize: typography.sizes.lg,
    fontWeight: '700',
    color: colors.white,
    marginLeft: spacing[2],
    fontFamily: typography.body,
  },
});

export default WorkoutScreen;
