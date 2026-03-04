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

// Postpartum recovery exercises by week
const POSTPARTUM_WEEKS = [
  {
    week: 1,
    title: 'Week 1-3: Immediate Recovery',
    subtitle: 'Focus on gentle healing, rest, and bonding',
    exercises: [
      {
        id: 'breast-support',
        title: 'Breast Support',
        duration: '2-3 min',
        description: 'Gentle breast massage and positioning support',
        icon: '🤱',
        color: colors.bloomPink,
      },
      {
        id: 'perineal-ice',
        title: 'Perineal Ice Packs',
        duration: '15-20 min',
        description: 'Reducing swelling and discomfort after delivery',
        icon: '❄️',
        color: colors.bloomLavender,
      },
      {
        id: 'pelvic-floor-rest',
        title: 'Pelvic Floor Rest',
        duration: '5-10 min',
        description: 'Light engagement only, avoid strain',
        icon: '😌',
        color: colors.bloomMint,
      },
    ],
    tips: [
      'Rest as much as possible — your body is recovering',
      'Stay hydrated and eat nutrient-dense foods',
      'Skin-to-skin bonding is healing for both you and baby',
      'Change positions frequently while resting',
    ],
  },
  {
    week: 2,
    title: 'Week 2-4: Gentle Movement',
    subtitle: 'Begin gentle movement with caution',
    exercises: [
      {
        id: 'seated-waist-twist',
        title: 'Seated Waist Twists',
        duration: '1-2 min',
        description: 'Gentle mobility for your back',
        icon: '🔄',
        color: colors.warning,
      },
      {
        id: 'foot-extensions',
        title: 'Foot Extensions',
        duration: '2 min',
        description: 'Reduce swelling in legs and feet',
        icon: '🦶',
        color: colors.neutral[500],
      },
    ],
    tips: [
      'Limit walking to short periods for now',
      'Avoid lifting anything heavier than your baby',
      'Take stairs one at a time, sit on the top step',
      'Gentle stretching if it doesn\'t cause discomfort',
    ],
  },
  {
    week: 3,
    title: 'Week 5-8: Foundation Building',
    subtitle: 'Begin rebuilding core strength slowly',
    exercises: [
      {
        id: 'isometric-transverse',
        title: 'Isometric Transverse Abdominis',
        duration: '3 min',
        description: 'Gentle core engagement without movement',
        icon: '💪',
        color: colors.bloomMint,
      },
      {
        id: 'diaphragmatic-breathing',
        title: 'Diaphragmatic Breathing',
        duration: '5 min',
        description: 'Deep belly breathing to connect with core',
        icon: '🫁',
        color: colors.bloomLavender,
      },
      {
        id: 'neck-rolls',
        title: 'Neck Rolls',
        duration: '2 min',
        description: 'Release tension from breastfeeding and holding baby',
        icon: '🗣️',
        color: colors.bloomPink,
      },
    ],
    tips: [
      'Think "pulling belly button toward spine" not crunches',
      'Avoid planks, sit-ups, or any movement that strains the lower back',
      'Breathe deeply into your belly',
      'Only do what feels comfortable — discomfort is a warning sign',
    ],
  },
  {
    week: 4,
    title: 'Week 9-12: Building Strength',
    subtitle: 'Strengthening gradually returning',
    exercises: [
      {
        id: 'knee-to-chest',
        title: 'Knee-to-Chest',
        duration: '3 min',
        description: 'Gentle stretch for hips and lower back',
        icon: '🦵',
        color: colors.bloomPink,
      },
      {
        id: 'wall-push-ups',
        title: 'Wall Push-Ups',
        duration: '3 min',
        description: 'Safe upper body strengthening',
        icon: '🏋️',
        color: colors.warning,
      },
      {
        id: 'calf-raises',
        title: 'Calf Raises',
        duration: '3 min',
        description: 'Strengthen legs for standing and carrying baby',
        icon: '🦶',
        color: colors.neutral[500],
      },
    ],
    tips: [
      'Great time to start returning to gentle walking',
      'Listen to your body — if it hurts, stop',
      'Focus on form over intensity',
      'Your pelvic floor needs time to fully heal',
    ],
  },
  {
    week: 5,
    title: 'Week 13-20: Increasing Activity',
    subtitle: 'Moderate activities are now more accessible',
    exercises: [
      {
        id: 'modified-squats',
        title: 'Modified Squats',
        duration: '5 min',
        description: 'Strengthens legs and glutes safely',
        icon: '🦵',
        color: colors.bloomNavy,
      },
      {
        id: 'glute-bridges',
        title: 'Glute Bridges',
        duration: '5 min',
        description: 'Strengthens glutes and lower back',
        icon: '🍑',
        color: colors.bloomPink,
      },
      {
        id: 'seated-side-bend',
        title: 'Seated Side Bends',
        duration: '3 min',
        description: 'Opens chest and stretches sides',
        icon: '📊',
        color: colors.bloomLavender,
      },
    ],
    tips: [
      'Walking 15-20 minutes is great for postpartum recovery',
      'Avoid high-impact activities',
      'Avoid jumping, jogging, or vigorous aerobics',
      'Your diastasis recti (separated ab muscles) is still recovering',
    ],
  },
  {
    week: 6,
    title: 'Week 21-28: Returning to Exercise',
    subtitle: 'Can gradually return to exercise under guidance',
    exercises: [
      {
        id: 'modified-plank',
        title: 'Modified Plank on Knees',
        duration: '3-5 min',
        description: 'Core strengthening variation for postpartum',
        icon: '🧘‍♀️',
        color: colors.warning,
      },
      {
        id: 'step-ups',
        title: 'Low Step-Ups',
        duration: '5 min',
        description: 'Strengthens legs and cardiovascular system',
        icon: '🪜',
        color: colors.bloomPink,
      },
      {
        id: 'cat-cow-stretch',
        title: 'Cat-Cow Stretch',
        duration: '3 min',
        description: 'Spine mobility and core activation',
        icon: '🐈',
        color: colors.bloomMint,
      },
    ],
    tips: [
      'Check with your healthcare provider before resuming intense exercise',
      'Start with lower intensity and shorter duration',
      'Avoid sit-ups or crunches until diastasis recti is healed',
      'Your core needs time to strengthen from the inside out',
    ],
  },
  {
    week: 7,
    title: 'Week 29-36: Advanced Recovery',
    subtitle: 'Can do most pre-pregnancy activities with modifications',
    exercises: [
      {
        id: 'forward-folds',
        title: 'Seated Forward Folds',
        duration: '5 min',
        description: 'Gentle hamstring and lower back stretch',
        icon: '🧍',
        color: colors.bloomLavender,
      },
      {
        id: 'arm-circles',
        title: 'Arm Circles',
        duration: '3 min',
        description: 'Shoulder mobility for breastfeeding',
        icon: '🤸',
        color: colors.bloomPink,
      },
      {
        id: 'hip-flexor-stretch',
        title: 'Hip Flexor Stretch',
        duration: '3 min',
        description: 'Opens tight hips from sitting and carrying',
        icon: '🦵',
        color: colors.bloomMint,
      },
    ],
    tips: [
      'You can return to many pre-pregnancy exercises',
      'Modify high-impact moves',
      'Focus on core stability exercises',
      'Avoid excessive forward flexion (sit-ups, heavy lifting overhead)',
    ],
  },
  {
    week: 8,
    title: 'Week 37+: Full Recovery Ready',
    subtitle: 'Most women can return to full pre-pregnancy fitness',
    exercises: [
      {
        id: 'full-body-stability',
        title: 'Full Body Stability',
        duration: '10-15 min',
        description: 'Complete stability and strength routine',
        icon: '🏋️‍♀️',
        color: colors.bloomMint,
      },
      {
        id: 'core-rehabilitation',
        title: 'Core Rehabilitation',
        duration: '5 min',
        description: 'Deep core engagement and strengthening',
        icon: '💪',
        color: colors.bloomNavy,
      },
      {
        id: 'mobility-full',
        title: 'Full Body Mobility',
        duration: '5 min',
        description: 'Complete mobility flow',
        icon: '🧘',
        color: colors.bloomLavender,
      },
    ],
    tips: [
      'You can gradually return to your pre-pregnancy fitness routine',
      'Continue modifying high-impact movements',
      'Focus on core stability and pelvic floor strength',
      'Your body has done incredible work — be patient and kind',
    ],
  },
];

const PostpartumScreen = ({ navigation }) => {
  const [selectedWeek, setSelectedWeek] = useState(0);
  const [currentWeek, setCurrentWeek] = useState(4);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const storedUser = await AsyncStorage.getItem('user');
      if (storedUser) {
        const userData = JSON.parse(storedUser);
        setCurrentWeek(userData.postpartum_week || 4);
      }
    } catch (error) {
      console.error('Error loading user:', error);
    }
  };

  const currentContent = POSTPARTUM_WEEKS[selectedWeek];

  const handleExercisePress = (exercise) => {
    navigation.navigate('ExerciseDetail', { 
      exercise,
      onComplete: () => {},
      isCompleted: false
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={28} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Postpartum Recovery</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Home')}>
          <Ionicons name="home" size={28} color={colors.bloomNavy} />
        </TouchableOpacity>
      </View>

      {/* Current Week Banner */}
      <View style={styles.weekBanner}>
        <Ionicons name="calendar" size={24} color={colors.white} />
        <View style={styles.weekContent}>
          <Text style={styles.weekLabel}>Current Week</Text>
          <Text style={styles.weekNumber}>{currentWeek}</Text>
        </View>
        <View style={styles.weekBadge}>
          <Text style={styles.weekBadgeText}>Postpartum</Text>
        </View>
      </View>

      {/* Timeline */}
      <ScrollView 
        style={styles.scrollView}
        horizontal
        showsHorizontalScrollIndicator={false}
      >
        {POSTPARTUM_WEEKS.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.weekItem,
              selectedWeek === index && styles.weekItemSelected,
            ]}
            onPress={() => setSelectedWeek(index)}
          >
            <Text style={[
              styles.weekItemNumber,
              selectedWeek === index && styles.weekItemSelectedNumber
            ]}>
              {item.week}
            </Text>
            <Text style={[
              styles.weekItemLabel,
              selectedWeek === index && styles.weekItemSelectedLabel
            ]}>
              Wk{item.week}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Content */}
      <ScrollView style={styles.contentScrollView}>
        <View style={styles.contentCard}>
          <Text style={styles.contentTitle}>{currentContent.title}</Text>
          <Text style={styles.contentSubtitle}>{currentContent.subtitle}</Text>

          {/* Exercises */}
          <View style={styles.exercisesSection}>
            <Text style={styles.sectionTitle}>
              {currentContent.exercises.length} exercise{currentContent.exercises.length !== 1 ? 's' : ''} for this week
            </Text>

            <View style={styles.exerciseList}>
              {currentContent.exercises.map((exercise, index) => (
                <TouchableOpacity
                  key={exercise.id}
                  style={styles.exerciseCard}
                  onPress={() => handleExercisePress(exercise)}
                  activeOpacity={0.7}
                >
                  <View style={styles.exerciseHeader}>
                    <View style={[styles.iconContainer, { backgroundColor: exercise.color + '20' }]}>
                      <Text style={styles.exerciseIcon}>{exercise.icon}</Text>
                    </View>
                    <View style={styles.exerciseInfo}>
                      <Text style={styles.exerciseTitle}>{exercise.title}</Text>
                      <Text style={styles.exerciseDuration}>{exercise.duration}</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color={colors.neutral[300]} />
                  </View>
                  <Text style={styles.exerciseDescription} numberOfLines={2}>
                    {exercise.description}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Tips */}
          <View style={styles.tipsSection}>
            <View style={styles.tipsHeader}>
              <Ionicons name="lightbulb" size={24} color={colors.warning} />
              <Text style={styles.tipsTitle}>Weekly Tips</Text>
            </View>

            {currentContent.tips.map((tip, index) => (
              <View key={index} style={styles.tipItem}>
                <View style={styles.tipNumber}>
                  <Text style={styles.tipNumberText}>{index + 1}</Text>
                </View>
                <Text style={styles.tipText}>{tip}</Text>
              </View>
            ))}
          </View>
        </View>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing[4],
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral[200],
  },
  headerTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.textPrimary,
    fontFamily: typography.body,
  },
  weekBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing[5],
    backgroundColor: colors.bloomNavy,
  },
  weekContent: {
    flex: 1,
    marginLeft: spacing[3],
  },
  weekLabel: {
    fontSize: typography.sizes.xs,
    color: colors.navy[100],
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontFamily: typography.body,
  },
  weekNumber: {
    fontSize: typography.sizes['3xl'],
    fontWeight: '700',
    color: colors.white,
    fontFamily: typography.display,
  },
  weekBadge: {
    backgroundColor: colors.white,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    borderRadius: borderRadius.md,
  },
  weekBadgeText: {
    fontSize: typography.sizes.xs,
    fontWeight: '600',
    color: colors.bloomNavy,
    fontFamily: typography.body,
  },
  scrollView: {
    paddingVertical: spacing[3],
  },
  weekItem: {
    minWidth: 70,
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    marginRight: spacing[3],
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.neutral[200],
  },
  weekItemSelected: {
    backgroundColor: colors.bloomNavy,
    borderColor: colors.bloomNavy,
  },
  weekItemNumber: {
    fontSize: typography.sizes.lg,
    fontWeight: '700',
    color: colors.textPrimary,
    fontFamily: typography.body,
  },
  weekItemSelectedNumber: {
    color: colors.white,
  },
  weekItemLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginTop: spacing[1],
    textTransform: 'uppercase',
    fontFamily: typography.body,
  },
  weekItemSelectedLabel: {
    color: colors.white,
  },
  contentScrollView: {
    flex: 1,
  },
  contentCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing[5],
    margin: spacing[4],
    ...shadows.sm,
  },
  contentTitle: {
    fontSize: typography.sizes['2xl'],
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing[1],
    fontFamily: typography.display,
  },
  contentSubtitle: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginBottom: spacing[6],
    fontFamily: typography.body,
  },
  exercisesSection: {
    marginBottom: spacing[6],
  },
  sectionTitle: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: spacing[4],
    fontFamily: typography.body,
  },
  exerciseList: {
    gap: spacing[3],
  },
  exerciseCard: {
    backgroundColor: colors.background,
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    borderWidth: 1,
    borderColor: colors.neutral[200],
  },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing[4],
  },
  exerciseIcon: {
    fontSize: 28,
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseTitle: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing[1],
    fontFamily: typography.body,
  },
  exerciseDuration: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
    fontFamily: typography.body,
  },
  exerciseDescription: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginTop: spacing[3],
    lineHeight: 20,
    fontFamily: typography.body,
  },
  tipsSection: {
    borderTopWidth: 1,
    borderTopColor: colors.neutral[100],
    paddingTop: spacing[6],
  },
  tipsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing[5],
  },
  tipsTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.textPrimary,
    marginLeft: spacing[3],
    fontFamily: typography.body,
  },
  tipItem: {
    flexDirection: 'row',
    marginBottom: spacing[4],
  },
  tipNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.bloomNavy,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing[3],
  },
  tipNumberText: {
    fontSize: typography.sizes.xs,
    fontWeight: '600',
    color: colors.white,
    fontFamily: typography.body,
  },
  tipText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 22,
    fontFamily: typography.body,
  },
});

export default PostpartumScreen;
