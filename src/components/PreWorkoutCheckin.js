import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Alert,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { generateWorkout } from '../services/workoutGenerator';

// BloomPT Theme
import theme from '../theme';
const { colors, typography, spacing, borderRadius, shadows } = theme;

const EnergyLevel = ({ value, onSelect }) => {
  const levels = [
    { value: 5, label: 'Great', icon: 'happy', color: colors.bloomMint },
    { value: 4, label: 'Good', icon: 'happy', color: colors.bloomMint },
    { value: 3, label: 'Okay', icon: 'happy', color: colors.warning },
    { value: 2, label: 'Tired', icon: 'sunny', color: colors.warning },
    { value: 1, label: 'Low', icon: 'sunny', color: colors.error },
  ];

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>How are you feeling today?</Text>
      <View style={styles.levelContainer}>
        {levels.map((level) => (
          <TouchableOpacity
            key={level.value}
            style={[
              styles.levelButton,
              value === level.value && styles.levelButtonSelected,
              value === level.value && { backgroundColor: level.color },
            ]}
            onPress={() => onSelect(level.value)}
            activeOpacity={0.7}
          >
            <Ionicons
              name={level.icon}
              size={28}
              color={value === level.value ? colors.white : level.color}
            />
            <Text
              style={[
                styles.levelLabel,
                value === level.value && styles.levelLabelSelected,
              ]}
            >
              {level.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const PainAreas = ({ selectedAreas, onToggle }) => {
  const areas = [
    { id: 'lower_back', label: 'Lower Back' },
    { id: 'hips', label: 'Hips' },
    { id: 'pelvic_girdle', label: 'Pelvic Girdle' },
    { id: 'round_ligament', label: 'Round Ligament' },
    { id: 'cervix', label: 'Cervix' },
    { id: 'shoulders', label: 'Shoulders' },
    { id: 'feet', label: 'Feet' },
    { id: 'legs', label: 'Legs' },
  ];

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Any pain or discomfort?</Text>
      <Text style={styles.sectionSubtitle}>
        Tap to mark areas with discomfort
      </Text>
      <View style={styles.painContainer}>
        {areas.map((area) => (
          <TouchableOpacity
            key={area.id}
            style={[
              styles.painButton,
              selectedAreas.includes(area.id) && styles.painButtonSelected,
            ]}
            onPress={() => onToggle(area.id)}
            activeOpacity={0.7}
          >
            <Ionicons
              name="ellipse-outline"
              size={24}
              color={selectedAreas.includes(area.id) ? colors.error : colors.neutral[400]}
            />
            <Text
              style={[
                styles.painLabel,
                selectedAreas.includes(area.id) && styles.painLabelSelected,
              ]}
            >
              {area.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const TimeChoice = ({ selected, onSelect }) => {
  const options = [
    { value: 5, label: "5 min", icon: 'time-outline' },
    { value: 15, label: '15 min', icon: 'hourglass-outline' },
    { value: 30, label: '30 min', icon: 'hourglass-outline' },
    { value: 'skip', label: 'Skip', icon: 'close-circle-outline', color: colors.error },
  ];

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>How much time do you have?</Text>
      <View style={styles.timeContainer}>
        {options.map((option) => (
          <TouchableOpacity
            key={option.value}
            style={[
              styles.timeButton,
              selected === option.value && styles.timeButtonSelected,
              selected === option.value && { backgroundColor: option.color || colors.bloomMint },
            ]}
            onPress={() => onSelect(option.value)}
            activeOpacity={0.7}
          >
            <Ionicons
              name={option.icon}
              size={24}
              color={selected === option.value ? colors.white : option.color || colors.bloomMint}
            />
            <Text
              style={[
                styles.timeLabel,
                selected === option.value && styles.timeLabelSelected,
              ]}
            >
              {option.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const NoteInput = ({ note, onChange }) => {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Notes (optional)</Text>
      <View style={styles.noteContainer}>
        <TextInput
          style={styles.noteInput}
          placeholder="Any other concerns or notes..."
          value={note}
          onChangeText={onChange}
          multiline
          numberOfLines={3}
          placeholderTextColor={colors.textMuted}
        />
      </View>
    </View>
  );
};

const PreWorkoutCheckin = ({ workout }) => {
  const navigation = useNavigation();
  const [energyLevel, setEnergyLevel] = useState(3);
  const [painAreas, setPainAreas] = useState([]);
  const [availableTime, setAvailableTime] = useState(15);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleTogglePain = (area) => {
    setPainAreas((prev) =>
      prev.includes(area)
        ? prev.filter((a) => a !== area)
        : [...prev, area]
    );
  };

  const handleSubmit = async () => {
    console.log('handleSubmit called');
    
    if (availableTime === 'skip') {
      Alert.alert(
        'Skip Workout',
        'Are you sure you want to skip this workout today? Remember, baby comes first! You can always try again tomorrow.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Skip',
            style: 'destructive',
            onPress: () => navigation.goBack(),
          },
        ]
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      const storedUser = await AsyncStorage.getItem('user');
      const userData = storedUser ? JSON.parse(storedUser) : {};
      
      const week = userData.current_week || 20;
      const fitnessLevel = userData.fitnessLevel || 'beginner';

      console.log('Generating workout with:', {
        week,
        energyLevel,
        painAreas,
        availableTime,
        fitnessLevel
      });

      const generatedWorkout = generateWorkout({
        week,
        energyLevel,
        painAreas,
        availableTime,
        fitnessLevel
      });

      console.log('Generated workout:', generatedWorkout);

      navigation.navigate('Workout', { 
        workout: generatedWorkout
      });
    } catch (error) {
      console.error('Error generating workout:', error);
      Alert.alert(
        'Error',
        'Unable to generate workout. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.contentContainer}>
        <View style={styles.header}>
          <Ionicons name="fitness" size={32} color={colors.bloomNavy} />
          <Text style={styles.headerTitle}>Pre-Workout Check-in</Text>
          <Text style={styles.headerSubtitle}>Let's customize your workout</Text>
        </View>

        {/* Workout Info */}
        {workout && (
          <View style={styles.workoutInfo}>
            <Text style={styles.workoutTitle}>{workout.title}</Text>
            <Text style={styles.workoutDuration}>{workout.duration} min</Text>
          </View>
        )}

        <EnergyLevel value={energyLevel} onSelect={setEnergyLevel} />
        <PainAreas
          selectedAreas={painAreas}
          onToggle={handleTogglePain}
        />
        <TimeChoice selected={availableTime} onSelect={setAvailableTime} />

        {/* Notes */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notes (optional)</Text>
          <View style={styles.noteContainer}>
            <TextInput
              style={styles.noteInput}
              placeholder="Any other concerns or notes..."
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={3}
              placeholderTextColor={colors.textMuted}
            />
          </View>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[
            styles.submitButton,
            styles.submitButtonActive,
          ]}
          onPress={handleSubmit}
          activeOpacity={0.8}
        >
          <Text style={styles.submitButtonText}>
            {availableTime === 'skip' ? 'Skip Workout' : 'Continue to Workout'}
          </Text>
        </TouchableOpacity>

        {/* Low Energy Warning */}
        {energyLevel < 2 && availableTime !== 'skip' && (
          <View style={styles.warningContainer}>
            <Ionicons name="warning" size={20} color={colors.warning} />
            <Text style={styles.warningText}>
              Low energy detected. Consider a lighter workout or rest day.
            </Text>
          </View>
        )}

        {/* Tips */}
        <View style={styles.tipsContainer}>
          <Ionicons name="lightbulb" size={20} color={colors.warning} />
          <Text style={styles.tipsText}>
            Tip: Select your energy level honestly so we can adapt your workout accordingly
          </Text>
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
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: spacing[5],
  },
  header: {
    alignItems: 'center',
    marginTop: spacing[2],
    marginBottom: spacing[5],
  },
  headerTitle: {
    fontSize: typography.sizes['2xl'],
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: spacing[2],
    fontFamily: typography.display,
  },
  headerSubtitle: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginTop: spacing[1],
    fontFamily: typography.body,
  },
  workoutInfo: {
    backgroundColor: colors.surface,
    padding: spacing[4],
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    marginBottom: spacing[4],
    ...shadows.sm,
  },
  workoutTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.textPrimary,
    fontFamily: typography.body,
  },
  workoutDuration: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginTop: spacing[1],
    fontFamily: typography.body,
  },
  section: {
    marginBottom: spacing[5],
  },
  sectionTitle: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing[2],
    fontFamily: typography.body,
  },
  sectionSubtitle: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
    marginBottom: spacing[3],
    fontFamily: typography.body,
  },
  levelContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  levelButton: {
    flex: 1,
    alignItems: 'center',
    padding: spacing[3],
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    marginHorizontal: spacing[1],
    ...shadows.xs,
  },
  levelButtonSelected: {
    ...shadows.md,
  },
  levelLabel: {
    marginTop: spacing[2],
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    fontFamily: typography.body,
  },
  levelLabelSelected: {
    color: colors.white,
    fontWeight: '700',
  },
  painContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  painButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    backgroundColor: colors.surface,
    borderRadius: borderRadius.full,
    margin: spacing[1],
    ...shadows.xs,
  },
  painButtonSelected: {
    backgroundColor: colors.pink[50],
    ...shadows.sm,
  },
  painLabel: {
    marginLeft: spacing[2],
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    fontFamily: typography.body,
  },
  painLabelSelected: {
    color: colors.error,
    fontWeight: '600',
  },
  timeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeButton: {
    flex: 1,
    alignItems: 'center',
    padding: spacing[3],
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    marginHorizontal: spacing[1],
    ...shadows.xs,
  },
  timeButtonSelected: {
    ...shadows.md,
  },
  timeLabel: {
    marginTop: spacing[2],
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    fontFamily: typography.body,
  },
  timeLabelSelected: {
    color: colors.white,
    fontWeight: '700',
  },
  noteContainer: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.neutral[200],
    padding: spacing[3],
  },
  noteInput: {
    fontSize: typography.sizes.sm,
    color: colors.textPrimary,
    textAlignVertical: 'top',
    fontFamily: typography.body,
  },
  submitButton: {
    backgroundColor: colors.bloomNavy,
    paddingVertical: spacing[4],
    borderRadius: borderRadius.full,
    alignItems: 'center',
    marginTop: spacing[2] + 2,
    ...shadows.md,
  },
  submitButtonActive: {
    backgroundColor: colors.bloomNavy,
  },
  submitButtonText: {
    fontSize: typography.sizes.lg,
    fontWeight: '700',
    color: colors.white,
    fontFamily: typography.body,
  },
  tipsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.neutral[50],
    padding: spacing[3],
    borderRadius: borderRadius.lg,
    marginTop: spacing[4],
    borderWidth: 1,
    borderColor: colors.neutral[200],
  },
  tipsText: {
    marginLeft: spacing[2],
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    flex: 1,
    lineHeight: 18,
    fontFamily: typography.body,
  },
  warningContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.pink[50],
    padding: spacing[3],
    borderRadius: borderRadius.lg,
    marginTop: spacing[3],
    borderWidth: 1,
    borderColor: colors.pink[200],
  },
  warningText: {
    marginLeft: spacing[2],
    fontSize: typography.sizes.sm,
    color: colors.pink[600],
    flex: 1,
    lineHeight: 18,
    fontFamily: typography.body,
  },
});

export default PreWorkoutCheckin;
