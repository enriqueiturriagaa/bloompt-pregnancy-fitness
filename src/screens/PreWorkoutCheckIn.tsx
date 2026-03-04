import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Slider,
  ActivityIndicator,
  Alert,
  Dimensions,
  Modal,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { supabase, dbHelpers } from '../../lib/supabase';

const { width } = Dimensions.get('window');

interface UserPreferences {
  user_id: string;
  preferred_workout_time: string | null;
}

interface AdaptiveWorkoutRecommendation {
  workout_id: string;
  title: string;
  description: string;
  difficulty: string;
  duration_minutes: number;
  modified_exercises: string[];
  reason: string;
}

// Body pain areas for selection
const painAreas = [
  { id: 'lower_back', label: 'Lower Back', icon: '🦴' },
  { id: 'hips', label: 'Hips', icon: '👯' },
  { id: 'pelvis', label: 'Pelvis/Perineum', icon: '📍' },
  { id: 'abdomen', label: 'Abdomen', icon: '🤰' },
  { id: 'chest', label: 'Chest/Breast', icon: '🫁' },
  { id: 'legs', label: 'Legs', icon: '🦵' },
  { id: 'feet', label: 'Feet', icon: '👠' },
  { id: 'neck', label: 'Neck', icon: '🦒' },
  { id: 'shoulders', label: 'Shoulders', icon: '🤷' },
  { id: 'none', label: 'None', icon: '✅' },
];

interface CheckInStep {
  step: number;
  title: string;
  description: string;
}

export default function PreWorkoutCheckIn() {
  const navigation = useNavigation();
  const [currentStep, setCurrentStep] = useState(0);
  const [energyLevel, setEnergyLevel] = useState(3); // 1-5 scale
  const [selectedPainAreas, setSelectedPainAreas] = useState<string[]>([]);
  const [availableTime, setAvailableTime] = useState(15); // 5, 15, 30 minutes
  const [loading, setLoading] = useState(false);
  const [showRecommendation, setShowRecommendation] = useState(false);
  const [recommendation, setRecommendation] = useState<AdaptiveWorkoutRecommendation | null>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [userPreferences, setUserPreferences] = useState<UserPreferences | null>(null);

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        const { data: profile } = await dbHelpers.getUserProfile(user.id);
        setUserProfile(profile);
        setUserPreferences(profile);
      }
    } catch (error) {
      console.error('Error loading user profile:', error);
    }
  };

  const checkInSteps: CheckInStep[] = [
    {
      step: 0,
      title: "How are you feeling today?",
      description: "Tap the slider to rate your current energy level. We'll use this to suggest appropriate workouts.",
    },
    {
      step: 1,
      title: "Any pain or discomfort?",
      description: "Select all areas where you feel pain or discomfort. This helps us modify exercises to keep you safe.",
    },
    {
      step: 2,
      title: "How much time do you have?",
      description: "Choose how much time you can dedicate to this workout. We'll find the best option for you.",
    },
    {
      step: 3,
      title: "Your recommendations",
      description: "We've analyzed your inputs and found the best workout options for today.",
    },
  ];

  const handleNextStep = () => {
    if (currentStep === 2) {
      // Generate recommendations before moving to step 3
      generateAndShowRecommendations();
      setCurrentStep(currentStep + 1);
    } else if (currentStep === 3) {
      // Start the workout
      if (recommendation) {
        navigation.navigate('Workout', { workout: { id: recommendation.workout_id, title: recommendation.title } });
      }
    } else if (currentStep < checkInSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const generateAndShowRecommendations = () => {
    const recommendations = generateRecommendations();
    if (recommendations.length > 0) {
      setRecommendation(recommendations[0]);
    }
  };

  const handleSkipGuiltFree = () => {
    Alert.alert(
      'Guilt-Free Option',
      'Skipping today is perfectly fine! Remember: the baby comes first. Take today as recovery/rest day.',
      [
        { text: 'Rest Day', style: 'default', onPress: () => navigation.goBack() },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const handleAlternativeWorkout = () => {
    Alert.alert(
      'Rest Day Option',
      'Since you mentioned fatigue or pain, consider a rest day, light stretching, or gentle prenatal yoga instead of a full workout.',
      [
        { text: 'Done', style: 'default', onPress: () => navigation.goBack() },
      ]
    );
  };

  const submitCheckIn = async () => {
    if (energyLevel <= 2 && selectedPainAreas.length > 0) {
      // Suggest rest day if low energy + pain
      handleAlternativeWorkout();
      return;
    }

    if (energyLevel <= 1 && selectedPainAreas.length === 0) {
      // Suggest complete rest if very low energy
      handleSkipGuiltFree();
      return;
    }

    setLoading(true);

    try {
      // Simulate adaptive workout recommendation (would connect to backend in real app)
      const recommendations = generateRecommendations();

      if (recommendations.length > 0) {
        setRecommendation(recommendations[0]);
        setShowRecommendation(true);
      } else {
        Alert.alert(
          'No Workouts Found',
          "We couldn't find a suitable workout based on your inputs. We recommend resting today.",
          [
            { text: 'Understood', style: 'default', onPress: () => navigation.goBack() },
          ]
        );
      }
    } catch (error) {
      console.error('Error submitting check-in:', error);
      Alert.alert(
        'Error',
        'There was an error processing your check-in. Please try again.',
        [{ text: 'OK', style: 'default' }]
      );
    } finally {
      setLoading(false);
    }
  };

  const generateRecommendations = (): AdaptiveWorkoutRecommendation[] => {
    const recommendations: AdaptiveWorkoutRecommendation[] = [];

    // Based on energy level, time, and pain areas
    if (availableTime >= 30 && energyLevel >= 4) {
      recommendations.push({
        workout_id: 'moderate-strength-30',
        title: 'Moderate Strength - Full Session',
        description: 'A comprehensive workout to build strength safely.',
        difficulty: 'moderate',
        duration_minutes: 30,
        modified_exercises: [],
        reason: 'You have energy and time for a full workout.',
      });
    }

    if (availableTime === 15) {
      if (energyLevel >= 3) {
        recommendations.push({
          workout_id: 'quick-strength-15',
          title: 'Quick Strength Circuit',
          description: '15 minutes of targeted strength exercises.',
          difficulty: 'easy',
          duration_minutes: 15,
          modified_exercises: [],
          reason: 'Your ideal time slot for today.',
        });
      }
    }

    if (selectedPainAreas.includes('lower_back')) {
      recommendations.push({
        workout_id: 'lower-back-support',
        title: 'Lower Back Support Routine',
        description: 'Gentle movements to support and strengthen your lower back.',
        difficulty: 'easy',
        duration_minutes: 15,
        modified_exercises: [
          'Avoid deep squats',
          'Add extra core stability work',
          'Reduce loading on back',
        ],
        reason: 'Lower back pain requires extra support today.',
      });
    }

    if (selectedPainAreas.includes('hips')) {
      recommendations.push({
        workout_id: 'hip-gentle-mobility',
        title: 'Gentle Hip Mobility',
        description: 'Light hip movements to keep you moving without discomfort.',
        difficulty: 'easy',
        duration_minutes: 10,
        modified_exercises: [
          'Reduce intensity on hip circles',
          'Focus on gentle range of motion',
          'Avoid deep lunges',
        ],
        reason: 'Hip discomfort needs gentle, supportive movements.',
      });
    }

    if (selectedPainAreas.includes('pelvis')) {
      recommendations.push({
        workout_id: 'pelvic-gentle-care',
        title: 'Pelvic Care Routine',
        description: 'Very gentle movements focusing on pelvic stability.',
        difficulty: 'easy',
        duration_minutes: 10,
        modified_exercises: [
          'No jumping movements',
          'Maintain pelvic floor engagement',
          'Keep movements slow and controlled',
        ],
        reason: 'Pelvic discomfort requires extreme gentleness.',
      });
    }

    // Default fallback
    if (recommendations.length === 0) {
      recommendations.push({
        workout_id: 'gentle-mobility',
        title: 'Gentle Mobility',
        description: 'Light movements to keep you moving.',
        difficulty: 'easy',
        duration_minutes: 10,
        modified_exercises: [],
        reason: 'Safe baseline for today.',
      });
    }

    return recommendations;
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return '#4CAF50';
      case 'moderate': return '#FF9800';
      case 'hard': return '#F44336';
      default: return '#9E9E9E';
    }
  };

  const getDifficultyLabel = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'Easy';
      case 'moderate': return 'Moderate';
      case 'hard': return 'Challenging';
      default: return 'N/A';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Progress Bar */}
        <View style={styles.progressBarContainer}>
          <View style={[
            styles.progressBar,
            { width: `${((currentStep + 1) / checkInSteps.length) * 100}%` }
          ]} />
        </View>

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Text style={styles.backButtonText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Pre-Workout Check-In</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Progress Steps */}
        <View style={styles.progressSteps}>
          {checkInSteps.map((step, index) => (
            <React.Fragment key={index}>
              <View style={[
                styles.stepDot,
                {
                  backgroundColor: index <= currentStep ? '#FFB6C1' : '#E0E0E0',
                },
                index === currentStep && styles.stepDotActive,
              ]} />
              {index < checkInSteps.length - 1 && (
                <View style={[
                  styles.stepLine,
                  { backgroundColor: index < currentStep ? '#FFB6C1' : '#E0E0E0' }
                ]} />
              )}
            </React.Fragment>
          ))}
        </View>

        {/* Step Content */}
        <View style={styles.stepContent}>
          <Text style={styles.stepTitle}>{checkInSteps[currentStep].title}</Text>
          <Text style={styles.stepDescription}>{checkInSteps[currentStep].description}</Text>

          {currentStep === 0 && (
            <View style={styles.energySection}>
              <Text style={styles.energyLabel}>Current Energy Level</Text>
              <Text style={styles.energyValue}>{energyLevel}/5</Text>
              <Slider
                style={styles.energySlider}
                minimumValue={1}
                maximumValue={5}
                value={energyLevel}
                onValueChange={(value) => setEnergyLevel(value as number)}
                step={1}
                minimumTrackTintColor="#FFB6C1"
                maximumTrackTintColor="#FFB6C1"
                thumbTintColor="#FF6B8B"
              />
              <View style={styles.energyLabels}>
                <Text style={[styles.energyLabel, energyLevel <= 2 && styles.energyLabelLow]}>Low</Text>
                <Text style={[styles.energyLabel, energyLevel === 3 && styles.energyLabelMedium]}>Medium</Text>
                <Text style={[styles.energyLabel, energyLevel >= 4 && styles.energyLabelHigh]}>High</Text>
              </View>
            </View>
          )}

          {currentStep === 1 && (
            <View style={styles.painSection}>
              <Text style={styles.painLabel}>Select Pain Areas</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.painScroll}>
                {painAreas.map((area) => (
                  <TouchableOpacity
                    key={area.id}
                    style={[
                      styles.painArea,
                      selectedPainAreas.includes(area.id) && styles.painAreaSelected,
                    ]}
                    onPress={() => {
                      if (selectedPainAreas.includes(area.id)) {
                        setSelectedPainAreas(selectedPainAreas.filter(a => a !== area.id));
                      } else {
                        setSelectedPainAreas([...selectedPainAreas, area.id]);
                      }
                    }}
                  >
                    <Text style={styles.painAreaIcon}>{area.icon}</Text>
                    <Text style={[
                      styles.painAreaLabel,
                      selectedPainAreas.includes(area.id) && styles.painAreaLabelSelected,
                    ]}>
                      {area.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {selectedPainAreas.length > 0 && (
                <View style={styles.selectedPains}>
                  <Text style={styles.selectedPainsLabel}>Selected:</Text>
                  <View style={styles.selectedPainsList}>
                    {selectedPainAreas.map((areaId) => {
                      const area = painAreas.find(a => a.id === areaId);
                      return area ? (
                        <View key={area.id} style={styles.selectedPainChip}>
                          <Text style={styles.selectedPainChipText}>{area.icon} {area.label}</Text>
                        </View>
                      ) : null;
                    })}
                  </View>
                </View>
              )}
            </View>
          )}

          {currentStep === 2 && (
            <View style={styles.timeSection}>
              <Text style={styles.timeLabel}>Available Time</Text>
              <View style={styles.timeOptions}>
                {[
                  { value: 5, label: '5 min', icon: '⚡' },
                  { value: 15, label: '15 min', icon: '🏃' },
                  { value: 30, label: '30 min', icon: '💪' },
                ].map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.timeOption,
                      availableTime === option.value && styles.timeOptionSelected,
                    ]}
                    onPress={() => setAvailableTime(option.value)}
                  >
                    <Text style={styles.timeOptionIcon}>{option.icon}</Text>
                    <Text style={[
                      styles.timeOptionLabel,
                      availableTime === option.value && styles.timeOptionLabelSelected,
                    ]}>
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {currentStep === 3 && (
            <View style={styles.recommendationSection}>
              <View style={styles.recommendationCard}>
                <View style={styles.recommendationHeader}>
                  <Text style={styles.recommendationTitle}>Recommended Workout</Text>
                  <View style={[
                    styles.recommendationDifficultyBadge,
                    { backgroundColor: getDifficultyColor(recommendation?.difficulty || 'easy') },
                  ]}>
                    <Text style={styles.recommendationDifficultyText}>
                      {getDifficultyLabel(recommendation?.difficulty || 'easy')}
                    </Text>
                  </View>
                </View>

                <Text style={styles.recommendationDuration}>
                  ⏱️ {recommendation?.duration_minutes} minutes
                </Text>

                <Text style={styles.recommendationDescription}>{recommendation?.description}</Text>

                {recommendation?.reason && (
                  <View style={styles.recommendationReason}>
                    <Text style={styles.recommendationReasonLabel}>💡 Why this workout:</Text>
                    <Text style={styles.recommendationReasonText}>{recommendation.reason}</Text>
                  </View>
                )}

                {recommendation?.modified_exercises && recommendation.modified_exercises.length > 0 && (
                  <View style={styles.modifiedExercises}>
                    <Text style={styles.modifiedExercisesLabel}>✅ Modifications Applied:</Text>
                    {recommendation.modified_exercises.map((exercise, index) => (
                      <Text key={index} style={styles.modifiedExercisesItem}>
                        • {exercise}
                      </Text>
                    ))}
                  </View>
                )}

                <TouchableOpacity
                  style={styles.startWorkoutButton}
                  onPress={() => navigation.navigate('Workout', { workout: { id: recommendation?.workout_id, title: recommendation?.title } })}
                >
                  <Text style={styles.startWorkoutButtonText}>Start Workout</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.skipButton}
                onPress={handleSkipGuiltFree}
              >
                <Text style={styles.skipButtonText}>😴 Rest Day (Baby First)</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Navigation Buttons */}
        <View style={styles.navigation}>
          {currentStep > 0 && (
            <TouchableOpacity style={styles.backButtonNav} onPress={() => setCurrentStep(currentStep - 1)}>
              <Text style={styles.backButtonTextNav}>Back</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[styles.nextButton, loading && styles.nextButtonDisabled]}
            onPress={loading ? undefined : handleNextStep}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : currentStep === 2 ? (
              <Text style={styles.nextButtonText}>Get Recommendations</Text>
            ) : currentStep === 3 ? (
              <Text style={styles.nextButtonText}>Start Workout</Text>
            ) : (
              <Text style={styles.nextButtonText}>Next</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Spacer */}
        <View style={styles.spacer} />
      </ScrollView>

      {/* Modal for Recommendation */}
      <Modal
        visible={showRecommendation && recommendation !== null}
        animationType="slide"
        transparent={true}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Your Recommendations</Text>
            <View style={styles.recommendationSummary}>
              <Text style={styles.recommendationSummaryText}>
                Based on your energy level ({energyLevel}/5), pain areas ({selectedPainAreas.length} selected), and available time ({availableTime} min), we recommend:
              </Text>
              <Text style={styles.recommendationSummaryWorkout}>
                "{recommendation?.title}"
              </Text>
            </View>
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setShowRecommendation(false)}
            >
              <Text style={styles.modalCloseButtonText}>Got It</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF7F5',
  },
  scrollView: {
    flex: 1,
  },
  progressBarContainer: {
    height: 4,
    backgroundColor: '#E0E0E0',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#FFB6C1',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    paddingTop: 60,
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    fontSize: 24,
    color: '#2D2D2D',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2D2D2D',
  },
  placeholder: {
    width: 40,
  },
  progressSteps: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginVertical: 16,
  },
  stepDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#E0E0E0',
  },
  stepDotActive: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  stepLine: {
    flex: 1,
    height: 2,
    marginLeft: 5,
  },
  stepContent: {
    padding: 20,
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2D2D2D',
    marginBottom: 12,
  },
  stepDescription: {
    fontSize: 16,
    color: '#666666',
    lineHeight: 24,
    marginBottom: 24,
  },
  energySection: {
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#FFB6C1',
  },
  energyLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2D2D2D',
    marginBottom: 16,
  },
  energyValue: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FF6B8B',
    marginBottom: 20,
  },
  energySlider: {
    width: '100%',
    marginBottom: 16,
  },
  energyLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  energyLabel: {
    fontSize: 14,
    color: '#999999',
  },
  energyLabelLow: {
    color: '#F44336',
    fontWeight: '600',
  },
  energyLabelMedium: {
    color: '#FF9800',
    fontWeight: '600',
  },
  energyLabelHigh: {
    color: '#4CAF50',
    fontWeight: '600',
  },
  painSection: {
    marginBottom: 20,
  },
  painLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2D2D2D',
    marginBottom: 16,
  },
  painScroll: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  painArea: {
    alignItems: 'center',
    padding: 16,
    marginRight: 12,
    backgroundColor: '#FFF',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    minWidth: 80,
  },
  painAreaSelected: {
    backgroundColor: '#FFF0F5',
    borderColor: '#FFB6C1',
  },
  painAreaIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  painAreaLabel: {
    fontSize: 14,
    color: '#666666',
  },
  painAreaLabelSelected: {
    color: '#FF6B8B',
    fontWeight: '600',
  },
  selectedPains: {
    marginBottom: 12,
  },
  selectedPainsLabel: {
    fontSize: 14,
    color: '#999999',
    marginBottom: 8,
  },
  selectedPainsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  selectedPainChip: {
    backgroundColor: '#FFF0F5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  selectedPainChipText: {
    fontSize: 14,
    color: '#FF6B8B',
  },
  timeSection: {
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#FFB6C1',
  },
  timeLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2D2D2D',
    marginBottom: 16,
  },
  timeOptions: {
    flexDirection: 'row',
    gap: 12,
  },
  timeOption: {
    flex: 1,
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#E0E0E0',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  timeOptionSelected: {
    backgroundColor: '#FFF0F5',
    borderColor: '#FFB6C1',
  },
  timeOptionIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  timeOptionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666666',
  },
  timeOptionLabelSelected: {
    color: '#FF6B8B',
  },
  recommendationSection: {
    alignItems: 'center',
  },
  recommendationCard: {
    backgroundColor: '#FFF',
    width: width - 40,
    borderRadius: 20,
    padding: 24,
    borderWidth: 2,
    borderColor: '#FFB6C1',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  recommendationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  recommendationTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2D2D2D',
    flex: 1,
  },
  recommendationDifficultyBadge: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    marginLeft: 12,
  },
  recommendationDifficultyText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  recommendationDuration: {
    fontSize: 16,
    color: '#666666',
    marginBottom: 12,
    textAlign: 'center',
  },
  recommendationDescription: {
    fontSize: 16,
    color: '#555555',
    lineHeight: 24,
    marginBottom: 20,
    textAlign: 'center',
  },
  recommendationReason: {
    backgroundColor: '#FFF0F5',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  recommendationReasonLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FF6B8B',
    marginBottom: 8,
  },
  recommendationReasonText: {
    fontSize: 14,
    color: '#555555',
    lineHeight: 20,
  },
  modifiedExercises: {
    backgroundColor: '#F5F5F5',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  modifiedExercisesLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666666',
    marginBottom: 12,
  },
  modifiedExercisesItem: {
    fontSize: 14,
    color: '#555555',
    lineHeight: 20,
    marginBottom: 6,
  },
  startWorkoutButton: {
    backgroundColor: '#FF6B8B',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  startWorkoutButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  skipButton: {
    marginTop: 16,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
  },
  skipButtonText: {
    fontSize: 16,
    color: '#999999',
    fontWeight: '600',
  },
  navigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 0,
    gap: 12,
  },
  backButtonNav: {
    padding: 12,
    backgroundColor: '#E0E0E0',
    borderRadius: 12,
  },
  backButtonTextNav: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D2D2D',
  },
  nextButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#FF6B8B',
    alignItems: 'center',
  },
  nextButtonDisabled: {
    opacity: 0.5,
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  spacer: {
    height: 40,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 40,
  },
  modalContent: {
    width: width - 40,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2D2D2D',
    marginBottom: 20,
  },
  recommendationSummary: {
    alignItems: 'center',
    marginBottom: 20,
  },
  recommendationSummaryText: {
    fontSize: 14,
    color: '#666666',
    textAlign: 'center',
    marginBottom: 12,
    lineHeight: 22,
  },
  recommendationSummaryWorkout: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FF6B8B',
  },
  modalCloseButton: {
    backgroundColor: '#FF6B8B',
    paddingVertical: 16,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
  },
  modalCloseButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});