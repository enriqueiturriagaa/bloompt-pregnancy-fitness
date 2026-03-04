import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Pressable,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// BloomPT Theme
import theme from '../theme';
const { colors, typography, spacing, borderRadius, shadows } = theme;

const { width, height } = Dimensions.get('window');

// Alternative exercises grouped by category
const ALTERNATIVE_EXERCISES = {
  'Warm-up': [
    {
      id: 'arm-circles',
      title: 'Arm Circles',
      description: 'Gentle arm rotations to warm up shoulders',
      difficulty: 'easy',
      duration: 60,
      equipment: [],
      category: 'Warm-up',
      instructions: ['Stand tall with arms extended', 'Make small circles forward', 'Reverse direction', 'Repeat 10 times each way']
    },
    {
      id: 'ankle-rotations',
      title: 'Ankle Rotations',
      description: 'Improve ankle mobility and circulation',
      difficulty: 'easy',
      duration: 60,
      equipment: [],
      category: 'Warm-up',
      instructions: ['Sit or stand', 'Lift one foot', 'Rotate ankle in circles', '10 circles each direction']
    },
  ],
  'Lower Body': [
    {
      id: 'wall-sit',
      title: 'Wall Sit',
      description: 'Isometric leg strengthening',
      difficulty: 'moderate',
      duration: 45,
      equipment: ['Wall'],
      category: 'Lower Body',
      instructions: ['Lean back against wall', 'Slide down to seated position', 'Hold for 30-45 seconds', 'Keep knees at 90 degrees']
    },
    {
      id: 'calf-raises',
      title: 'Calf Raises',
      description: 'Strengthen calves and improve balance',
      difficulty: 'easy',
      duration: 60,
      equipment: [],
      category: 'Lower Body',
      instructions: ['Stand with feet hip-width apart', 'Rise up onto toes', 'Lower slowly', 'Complete 15 reps']
    },
    {
      id: 'side-lying-leg-lifts',
      title: 'Side-Lying Leg Lifts',
      description: 'Strengthen hips and outer thighs',
      difficulty: 'easy',
      duration: 90,
      equipment: ['Yoga mat'],
      category: 'Lower Body',
      instructions: ['Lie on side with legs straight', 'Lift top leg up slowly', 'Lower with control', '15 reps each side']
    },
  ],
  'Upper Body': [
    {
      id: 'dumbbell-rows',
      title: 'Seated Dumbbell Rows',
      description: 'Strengthen back safely seated',
      difficulty: 'moderate',
      duration: 90,
      equipment: ['Light dumbbells'],
      category: 'Upper Body',
      instructions: ['Sit on edge of chair', 'Hinge forward slightly', 'Pull weights to hips', 'Lower with control']
    },
    {
      id: 'bicep-curls',
      title: 'Seated Bicep Curls',
      description: 'Safe arm strengthening',
      difficulty: 'easy',
      duration: 90,
      equipment: ['Light dumbbells'],
      category: 'Upper Body',
      instructions: ['Sit with back supported', 'Curl weights to shoulders', 'Lower slowly', '12-15 reps']
    },
  ],
  'Core': [
    {
      id: 'standing-side-bend',
      title: 'Standing Side Bends',
      description: 'Gentle core stretch and strengthen',
      difficulty: 'easy',
      duration: 60,
      equipment: [],
      category: 'Core',
      instructions: ['Stand with feet hip-width apart', 'Reach one arm overhead', 'Bend to opposite side', 'Hold 10 seconds each side']
    },
    {
      id: 'seated-hollow-hold',
      title: 'Seated Hollow Hold',
      description: 'Safe core activation seated',
      difficulty: 'moderate',
      duration: 45,
      equipment: ['Chair'],
      category: 'Core',
      instructions: ['Sit on edge of chair', 'Lean back slightly', 'Lift one knee toward chest', 'Hold 15-20 seconds']
    },
  ],
  'Mobility': [
    {
      id: 'hip-circles',
      title: 'Hip Circles',
      description: 'Improve hip mobility',
      difficulty: 'easy',
      duration: 60,
      equipment: [],
      category: 'Mobility',
      instructions: ['Stand on one leg', 'Draw circles with knee', '10 circles each direction', 'Switch legs']
    },
    {
      id: 'thoracic-rotation',
      title: 'Seated Thoracic Rotation',
      description: 'Improve upper back mobility',
      difficulty: 'easy',
      duration: 60,
      equipment: ['Chair'],
      category: 'Mobility',
      instructions: ['Sit tall in chair', 'Cross arms over chest', 'Rotate torso side to side', '10 reps each side']
    },
  ],
  'Stretching': [
    {
      id: 'seated-hamstring-stretch',
      title: 'Seated Hamstring Stretch',
      description: 'Stretch hamstrings safely',
      difficulty: 'easy',
      duration: 60,
      equipment: ['Chair'],
      category: 'Stretching',
      instructions: ['Sit on edge of chair', 'Extend one leg straight', 'Hinge forward from hips', 'Hold 30 seconds each leg']
    },
    {
      id: 'chest-stretch',
      title: 'Doorway Chest Stretch',
      description: 'Open chest and shoulders',
      difficulty: 'easy',
      duration: 60,
      equipment: ['Doorway'],
      category: 'Stretching',
      instructions: ['Stand in doorway', 'Place forearms on frame', 'Step through gently', 'Hold 30 seconds']
    },
  ],
};

const SwapExerciseModal = ({ visible, currentExercise, onSwap, onClose }) => {
  const [alternatives, setAlternatives] = useState([]);

  useEffect(() => {
    if (currentExercise) {
      const category = currentExercise.category || 'Warm-up';
      const sameCategory = ALTERNATIVE_EXERCISES[category] || [];
      
      const allCategories = Object.keys(ALTERNATIVE_EXERCISES);
      const otherCategories = allCategories.filter(c => c !== category);
      const randomOther = otherCategories
        .flatMap(c => ALTERNATIVE_EXERCISES[c])
        .filter(() => Math.random() > 0.5)
        .slice(0, 2);
      
      setAlternatives([...sameCategory, ...randomOther]);
    }
  }, [currentExercise]);

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'easy': return colors.bloomMint;
      case 'moderate': return colors.warning;
      case 'hard': return colors.error;
      default: return colors.neutral[400];
    }
  };

  const handleSwap = (newExercise) => {
    onSwap(currentExercise, newExercise);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.modalContent} onPress={() => {}}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Swap Exercise</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={28} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          {/* Current Exercise */}
          <View style={styles.currentExercise}>
            <Text style={styles.currentLabel}>Current:</Text>
            <Text style={styles.currentTitle}>{currentExercise?.title}</Text>
          </View>

          {/* Alternatives */}
          <Text style={styles.alternativesLabel}>
            Choose an alternative ({alternatives.length} options)
          </Text>

          <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
            {alternatives.map((exercise, index) => (
              <TouchableOpacity
                key={exercise.id}
                style={styles.alternativeCard}
                onPress={() => handleSwap(exercise)}
                activeOpacity={0.7}
              >
                <View style={styles.alternativeHeader}>
                  <View style={styles.alternativeInfo}>
                    <Text style={styles.alternativeTitle}>{exercise.title}</Text>
                    <Text style={styles.alternativeCategory}>{exercise.category}</Text>
                  </View>
                  <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(exercise.difficulty) + '20' }]}>
                    <Text style={[styles.difficultyText, { color: getDifficultyColor(exercise.difficulty) }]}>
                      {exercise.difficulty}
                    </Text>
                  </View>
                </View>

                <Text style={styles.alternativeDescription} numberOfLines={2}>
                  {exercise.description}
                </Text>

                <View style={styles.alternativeMeta}>
                  <View style={styles.metaItem}>
                    <Ionicons name="time-outline" size={14} color={colors.textSecondary} />
                    <Text style={styles.metaText}>{Math.floor(exercise.duration / 60)} min</Text>
                  </View>
                  {exercise.equipment && exercise.equipment.length > 0 && (
                    <View style={styles.metaItem}>
                      <Ionicons name="fitness-outline" size={14} color={colors.textSecondary} />
                      <Text style={styles.metaText}>{exercise.equipment.join(', ')}</Text>
                    </View>
                  )}
                </View>

                <View style={styles.swapButton}>
                  <Ionicons name="swap-horizontal" size={20} color={colors.bloomNavy} />
                  <Text style={styles.swapButtonText}>Swap to this</Text>
                </View>
              </TouchableOpacity>
            ))}

            {/* Skip option */}
            <TouchableOpacity
              style={styles.skipCard}
              onPress={() => handleSwap(null)}
            >
              <Ionicons name="remove-circle-outline" size={24} color={colors.neutral[400]} />
              <Text style={styles.skipText}>Skip this exercise entirely</Text>
            </TouchableOpacity>

            <View style={{ height: spacing[5] * 2 }} />
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    maxHeight: height * 0.8,
    minHeight: height * 0.5,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing[5],
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral[100],
  },
  title: {
    fontSize: typography.sizes.xl,
    fontWeight: '700',
    color: colors.textPrimary,
    fontFamily: typography.display,
  },
  currentExercise: {
    backgroundColor: colors.pink[50],
    padding: spacing[4],
    marginHorizontal: spacing[4],
    marginTop: spacing[4],
    borderRadius: borderRadius.lg,
    borderLeftWidth: 4,
    borderLeftColor: colors.bloomNavy,
  },
  currentLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginBottom: spacing[1],
    fontFamily: typography.body,
  },
  currentTitle: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.bloomNavy,
    fontFamily: typography.body,
  },
  alternativesLabel: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginHorizontal: spacing[4],
    marginTop: spacing[5],
    marginBottom: spacing[3],
    fontFamily: typography.body,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: spacing[4],
  },
  alternativeCard: {
    backgroundColor: colors.background,
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    marginBottom: spacing[3],
    borderWidth: 1,
    borderColor: colors.neutral[200],
  },
  alternativeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing[2],
  },
  alternativeInfo: {
    flex: 1,
  },
  alternativeTitle: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.textPrimary,
    fontFamily: typography.body,
  },
  alternativeCategory: {
    fontSize: typography.sizes.xs,
    color: colors.bloomNavy,
    marginTop: spacing[1],
    fontFamily: typography.body,
  },
  difficultyBadge: {
    paddingHorizontal: spacing[2] + 2,
    paddingVertical: spacing[1],
    borderRadius: borderRadius.full,
  },
  difficultyText: {
    fontSize: typography.sizes.xs,
    fontWeight: '600',
    fontFamily: typography.body,
  },
  alternativeDescription: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: spacing[3],
    fontFamily: typography.body,
  },
  alternativeMeta: {
    flexDirection: 'row',
    marginBottom: spacing[3],
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: spacing[4],
  },
  metaText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginLeft: spacing[1],
    fontFamily: typography.body,
  },
  swapButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.pink[50],
    paddingVertical: spacing[3],
    borderRadius: borderRadius.lg,
  },
  swapButtonText: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.bloomNavy,
    marginLeft: spacing[2],
    fontFamily: typography.body,
  },
  skipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.neutral[100],
    paddingVertical: spacing[4],
    borderRadius: borderRadius.lg,
    marginTop: spacing[2],
  },
  skipText: {
    fontSize: typography.sizes.sm,
    color: colors.neutral[400],
    marginLeft: spacing[2],
    fontFamily: typography.body,
  },
});

export default SwapExerciseModal;
