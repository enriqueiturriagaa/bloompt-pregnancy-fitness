import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
  Image,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// BloomPT Theme
import theme from '../theme';
const { colors, typography, spacing, borderRadius, shadows } = theme;

const { width } = Dimensions.get('window');

const ExerciseDetailScreen = ({ route, navigation }) => {
  const { exercise, onComplete, isCompleted } = route.params;
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLiked, setIsLiked] = useState(false);

  useEffect(() => {
    let interval;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= (exercise.duration || 120)) {
            clearInterval(interval);
            setIsPlaying(false);
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, exercise.duration]);

  const handleLike = () => {
    setIsLiked(!isLiked);
  };

  const handleComplete = () => {
    if (onComplete) {
      onComplete();
    }
    Alert.alert(
      'Exercise Complete! 💪',
      'Great job! Keep up the good work.',
      [
        { 
          text: 'Continue', 
          onPress: () => navigation.goBack()
        }
      ]
    );
  };

  const getDifficultyColor = () => {
    switch (exercise.difficulty) {
      case 'easy': return colors.bloomMint;
      case 'moderate': return colors.warning;
      case 'hard': return colors.error;
      default: return colors.neutral[400];
    }
  };

  const getDifficultyLabel = () => {
    switch (exercise.difficulty) {
      case 'easy': return 'Easy';
      case 'moderate': return 'Moderate';
      case 'hard': return 'Challenging';
      default: return 'Unknown';
    }
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Exercise Details</Text>
        <TouchableOpacity onPress={handleLike} style={styles.likeButton}>
          <Ionicons
            name={isLiked ? 'heart' : 'heart-outline'}
            size={24}
            color={isLiked ? colors.bloomPink : colors.neutral[400]}
          />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.contentContainer}>
        {/* Animated GIF */}
        <View style={styles.gifContainer}>
          <Image
            source={{ uri: exercise.gifUrl || 'https://media.giphy.com/media/3oriO04qxVReM5rJEA/giphy.gif' }}
            style={styles.exerciseGif}
            resizeMode="cover"
          />
          <View style={styles.gifOverlay}>
            <View style={styles.playOverlay}>
              <Ionicons name="play-circle" size={60} color="rgba(255,255,255,0.9)" />
            </View>
          </View>
        </View>

        {/* Exercise Info */}
        <View style={styles.exerciseInfoCard}>
          <View style={styles.titleRow}>
            <Text style={styles.exerciseTitle}>{exercise.title}</Text>
            {isCompleted && (
              <View style={styles.completedBadge}>
                <Ionicons name="checkmark-circle" size={20} color={colors.bloomMint} />
                <Text style={styles.completedText}>Done</Text>
              </View>
            )}
          </View>
          
          <View style={styles.exerciseMeta}>
            <View style={styles.difficultyBadge}>
              <View style={[styles.difficultyDot, { backgroundColor: getDifficultyColor() }]} />
              <Text style={styles.difficultyText}>{getDifficultyLabel()}</Text>
            </View>
            
            {exercise.duration && (
              <View style={styles.durationBadge}>
                <Ionicons name="time-outline" size={16} color={colors.textSecondary} />
                <Text style={styles.durationText}>
                  {Math.floor(exercise.duration / 60)} min
                </Text>
              </View>
            )}
            
            {exercise.category && (
              <View style={styles.categoryBadge}>
                <Text style={styles.categoryText}>{exercise.category}</Text>
              </View>
            )}
          </View>
        </View>

        {/* Description */}
        {exercise.description && (
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Ionicons name="information-circle" size={20} color={colors.bloomPink} />
              <Text style={styles.sectionTitle}>About This Exercise</Text>
            </View>
            <Text style={styles.sectionText}>{exercise.description}</Text>
          </View>
        )}

        {/* Step-by-Step Instructions */}
        {exercise.instructions && exercise.instructions.length > 0 && (
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Ionicons name="list" size={20} color={colors.bloomMint} />
              <Text style={styles.sectionTitle}>Step-by-Step Instructions</Text>
            </View>
            <View style={styles.instructionsList}>
              {exercise.instructions.map((instruction, index) => (
                <View key={index} style={styles.instructionItem}>
                  <View style={styles.instructionNumber}>
                    <Text style={styles.instructionNumberText}>{index + 1}</Text>
                  </View>
                  <Text style={styles.instructionText}>{instruction}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Equipment Needed */}
        {exercise.equipment && exercise.equipment.length > 0 && (
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Ionicons name="construct" size={20} color={colors.warning} />
              <Text style={styles.sectionTitle}>Equipment Needed</Text>
            </View>
            <View style={styles.equipmentList}>
              {exercise.equipment.map((item, index) => (
                <View key={index} style={styles.equipmentItem}>
                  <Ionicons name="checkmark-circle" size={18} color={colors.bloomMint} />
                  <Text style={styles.equipmentText}>{item}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Safety Tips */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Ionicons name="shield-checkmark" size={20} color={colors.info} />
            <Text style={styles.sectionTitle}>Safety Tips</Text>
          </View>
          <View style={styles.safetyList}>
            <View style={styles.safetyItem}>
              <Ionicons name="checkmark-circle" size={16} color={colors.bloomMint} />
              <Text style={styles.safetyText}>Listen to your body</Text>
            </View>
            <View style={styles.safetyItem}>
              <Ionicons name="checkmark-circle" size={16} color={colors.bloomMint} />
              <Text style={styles.safetyText}>Stay hydrated</Text>
            </View>
            <View style={styles.safetyItem}>
              <Ionicons name="checkmark-circle" size={16} color={colors.bloomMint} />
              <Text style={styles.safetyText}>Avoid lying flat on your back after 1st trimester</Text>
            </View>
            <View style={styles.safetyItem}>
              <Ionicons name="checkmark-circle" size={16} color={colors.bloomMint} />
              <Text style={styles.safetyText}>Stop if you feel dizzy or uncomfortable</Text>
            </View>
          </View>
        </View>

        {/* Spacer */}
        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Timer Display */}
      {isPlaying && (
        <View style={styles.timerBar}>
          <Text style={styles.timerText}>{formatDuration(currentTime)}</Text>
          <View style={styles.timerProgress}>
            <View 
              style={[
                styles.timerProgressFill, 
                { width: `${(currentTime / (exercise.duration || 120)) * 100}%` }
              ]} 
            />
          </View>
        </View>
      )}

      {/* Bottom Control Bar */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.timerButton}
          onPress={() => setIsPlaying(!isPlaying)}
        >
          <Ionicons name={isPlaying ? 'pause' : 'timer'} size={24} color={colors.bloomNavy} />
          <Text style={styles.timerButtonText}>
            {isPlaying ? 'Pause' : 'Timer'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.completeButton,
            isCompleted && styles.completeButtonDone
          ]}
          onPress={handleComplete}
        >
          <Ionicons 
            name={isCompleted ? "checkmark-circle" : "checkmark-circle-outline"} 
            size={24} 
            color={colors.white} 
          />
          <Text style={styles.completeButtonText}>
            {isCompleted ? 'Completed' : 'Mark Complete'}
          </Text>
        </TouchableOpacity>
      </View>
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
    backgroundColor: colors.surface,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral[200],
  },
  backButton: {
    padding: spacing[2],
  },
  headerTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.textPrimary,
    fontFamily: typography.body,
  },
  likeButton: {
    padding: spacing[2],
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 120,
  },
  gifContainer: {
    width: width,
    height: width * 0.75,
    backgroundColor: colors.navy[800],
    position: 'relative',
  },
  exerciseGif: {
    width: '100%',
    height: '100%',
  },
  gifOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playOverlay: {
    opacity: 0.9,
  },
  exerciseInfoCard: {
    backgroundColor: colors.surface,
    padding: spacing[5],
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral[200],
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  exerciseTitle: {
    fontSize: typography.sizes['2xl'],
    fontWeight: '700',
    color: colors.textPrimary,
    flex: 1,
    fontFamily: typography.display,
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.mint[50],
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1] + 2,
    borderRadius: borderRadius.full,
  },
  completedText: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.bloomMint,
    marginLeft: spacing[1],
    fontFamily: typography.body,
  },
  exerciseMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing[3],
    flexWrap: 'wrap',
    gap: spacing[2],
  },
  difficultyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1] + 2,
    backgroundColor: colors.pink[50],
    borderRadius: borderRadius.full,
  },
  difficultyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: spacing[1] + 2,
  },
  difficultyText: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.textPrimary,
    fontFamily: typography.body,
  },
  durationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1] + 2,
    backgroundColor: colors.neutral[100],
    borderRadius: borderRadius.full,
  },
  durationText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginLeft: spacing[1],
    fontFamily: typography.body,
  },
  categoryBadge: {
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1] + 2,
    backgroundColor: colors.lavender[50],
    borderRadius: borderRadius.full,
  },
  categoryText: {
    fontSize: typography.sizes.sm,
    color: colors.bloomLavender,
    fontWeight: '500',
    fontFamily: typography.body,
  },
  sectionCard: {
    backgroundColor: colors.surface,
    padding: spacing[5],
    marginTop: spacing[3],
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing[4],
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.textPrimary,
    marginLeft: spacing[2] + 2,
    fontFamily: typography.body,
  },
  sectionText: {
    fontSize: typography.sizes.base,
    lineHeight: 24,
    color: colors.textSecondary,
    fontFamily: typography.body,
  },
  instructionsList: {
    gap: spacing[3],
  },
  instructionItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  instructionNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.bloomNavy,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing[3],
  },
  instructionNumberText: {
    fontSize: typography.sizes.sm,
    fontWeight: '700',
    color: colors.white,
    fontFamily: typography.body,
  },
  instructionText: {
    flex: 1,
    fontSize: typography.sizes.base,
    lineHeight: 24,
    color: colors.textSecondary,
    paddingTop: 2,
    fontFamily: typography.body,
  },
  equipmentList: {
    gap: spacing[2] + 2,
  },
  equipmentItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  equipmentText: {
    marginLeft: spacing[2] + 2,
    fontSize: typography.sizes.base,
    color: colors.textSecondary,
    fontFamily: typography.body,
  },
  safetyList: {
    gap: spacing[2] + 2,
  },
  safetyItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  safetyText: {
    marginLeft: spacing[2] + 2,
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    fontFamily: typography.body,
  },
  bottomSpacer: {
    height: spacing[5] * 2,
  },
  timerBar: {
    position: 'absolute',
    bottom: 80,
    left: spacing[4],
    right: spacing[4],
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    ...shadows.md,
  },
  timerText: {
    fontSize: typography.sizes['3xl'],
    fontWeight: '700',
    color: colors.bloomNavy,
    textAlign: 'center',
    marginBottom: spacing[3],
    fontFamily: typography.display,
  },
  timerProgress: {
    height: 6,
    backgroundColor: colors.neutral[200],
    borderRadius: 3,
    overflow: 'hidden',
  },
  timerProgressFill: {
    height: '100%',
    backgroundColor: colors.bloomNavy,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.neutral[200],
    gap: spacing[3],
  },
  timerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing[4],
    paddingHorizontal: spacing[5],
    backgroundColor: colors.neutral[100],
    borderRadius: borderRadius.lg,
  },
  timerButtonText: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.bloomNavy,
    marginLeft: spacing[2],
    fontFamily: typography.body,
  },
  completeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bloomMint,
    paddingVertical: spacing[4],
    borderRadius: borderRadius.full,
    ...shadows.md,
  },
  completeButtonDone: {
    backgroundColor: colors.bloomMint,
  },
  completeButtonText: {
    fontSize: typography.sizes.lg,
    fontWeight: '700',
    color: colors.white,
    marginLeft: spacing[2],
    fontFamily: typography.body,
  },
});

export default ExerciseDetailScreen;
