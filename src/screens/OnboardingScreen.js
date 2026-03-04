import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Alert,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker';

// BloomPT Theme
import theme from '../theme';
const { colors, typography, spacing, borderRadius, shadows } = theme;

// Supabase
import { signUp, signIn, createUserProfile, getUserProfile } from '../services/supabase';

export default function OnboardingScreen({ navigation }) {
  const [step, setStep] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    dueDate: null,
    fitnessLevel: 'beginner',
    trimester: 1,
    goals: [],
  });

  const nextStep = () => {
    console.log('nextStep called, step:', step, 'isSaving:', isSaving);
    
    if (isSaving) return;
    
    if (step < 4) {
      setStep(step + 1);
    } else {
      console.log('Calling saveUser from nextStep');
      saveUser();
    }
  };

  const prevStep = () => {
    if (step > 0) {
      setStep(step - 1);
    }
  };

  const calculateCurrentWeek = (dueDate) => {
    if (!dueDate || !(dueDate instanceof Date) || isNaN(dueDate.getTime())) {
      return 20;
    }
    const now = new Date();
    const diffTime = dueDate.getTime() - now.getTime();
    const diffDays = diffTime / (1000 * 60 * 60 * 24);
    const weeksRemaining = diffDays / 7;
    const currentWeek = Math.round(40 - weeksRemaining);
    return Math.max(1, Math.min(42, currentWeek));
  };

  const formatDate = (date) => {
    if (!date) return 'Select your due date';
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
  };

  const onDateChange = (event, selectedDate) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setFormData({ ...formData, dueDate: selectedDate });
    }
  };

  const saveUser = async () => {
    console.log('saveUser called, isSaving:', isSaving);
    
    if (isSaving) {
      console.log('Already saving, returning');
      return;
    }
    
    setIsSaving(true);
    console.log('setIsSaving(true)');
    
    try {
      const currentWeek = calculateCurrentWeek(formData.dueDate);
      const trimester = currentWeek <= 13 ? 1 : currentWeek <= 26 ? 2 : 3;
      
      // Save to AsyncStorage first (always works)
      const localUser = {
        ...formData,
        dueDate: formData.dueDate ? formData.dueDate.toISOString() : null,
        current_week: currentWeek,
        trimester: trimester,
      };
      await AsyncStorage.setItem('user', JSON.stringify(localUser));
      console.log('User saved to AsyncStorage!');
      
      // Try Supabase (may fail if not configured)
      try {
        console.log('Creating auth account...');
        const { data: authData, error: authError } = await signUp(
          formData.email,
          formData.password,
          {
            week_of_pregnancy: currentWeek,
            fitness_level: formData.fitnessLevel,
          }
        );
        
        if (authError) {
          if (authError.message?.includes('already registered')) {
            console.log('User exists, signing in...');
            const { data: signInData, error: signInError } = await signIn(
              formData.email,
              formData.password
            );
            if (signInError) {
              console.log('Sign in error, continuing with local storage');
            }
          } else {
            console.log('Auth error, continuing with local storage:', authError.message);
          }
        } else {
          console.log('Creating user profile...');
          const { data: profileData, error: profileError } = await createUserProfile({
            first_name: formData.name,
            due_date: formData.dueDate ? formData.dueDate.toISOString().split('T')[0] : null,
            current_week: currentWeek,
            fitness_level: formData.fitnessLevel,
            goals: formData.goals,
          });
          
          if (profileError) {
            console.error('Profile creation error:', profileError);
          }
        }
      } catch (supabaseError) {
        console.log('Supabase not available, using local storage only');
      }
      
      console.log('User saved successfully!');
      
      navigation.reset({
        index: 0,
        routes: [{ name: 'Home' }],
      });
      
    } catch (error) {
      console.error('Save user error:', error);
      setIsSaving(false);
      
      if (Platform.OS === 'web') {
        alert(error.message || 'Failed to save. Please try again.');
      } else {
        Alert.alert('Error', error.message || 'Failed to save. Please try again.');
      }
    }
  };

  const steps = [
    {
      title: 'Welcome to BloomPT',
      subtitle: 'Your pregnancy fitness companion',
      icon: 'heart',
      color: colors.bloomPink,
    },
    {
      title: 'Create Account',
      subtitle: 'Let\'s get you set up',
      icon: 'person',
      color: colors.bloomMint,
    },
    {
      title: 'Due Date',
      subtitle: 'When is baby arriving?',
      icon: 'calendar',
      color: colors.bloomLavender,
    },
    {
      title: 'Fitness Level',
      subtitle: 'How active are you?',
      icon: 'fitness',
      color: colors.bloomMint,
    },
    {
      title: 'Your Goals',
      subtitle: 'What do you want to achieve?',
      icon: 'flag',
      color: colors.bloomPink,
    },
  ];

  const renderStep = () => {
    console.log('renderStep called with step:', step);
    
    switch (step) {
      case 0:
        return (
          <View style={styles.welcomeContent}>
            <View style={styles.welcomeIconCircle}>
              <Ionicons name="heart" size={48} color={colors.bloomPink} />
            </View>
            <Text style={styles.welcomeTitle}>{steps[0].title}</Text>
            <Text style={styles.welcomeSubtitle}>{steps[0].subtitle}</Text>
            <Text style={styles.welcomeDescription}>
              Personalized workouts, expert guidance, and support through every trimester of your pregnancy journey.
            </Text>
          </View>
        );
      case 1:
        return (
          <View style={styles.formContent}>
            <Text style={styles.label}>Your Name</Text>
            {Platform.OS === 'web' ? (
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter your name"
                style={{
                  width: '100%',
                  padding: spacing[4],
                  fontSize: typography.sizes.base,
                  borderWidth: 2,
                  borderColor: colors.bloomPink,
                  borderRadius: borderRadius.lg,
                  backgroundColor: colors.surface,
                  color: colors.textPrimary,
                  marginBottom: spacing[4],
                  fontFamily: typography.body,
                }}
              />
            ) : (
              <TextInput
                style={styles.input}
                value={formData.name}
                onChangeText={(text) => setFormData({ ...formData, name: text })}
                placeholder="Enter your name"
                placeholderTextColor={colors.textMuted}
              />
            )}
            
            <Text style={styles.label}>Email</Text>
            {Platform.OS === 'web' ? (
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="your@email.com"
                style={{
                  width: '100%',
                  padding: spacing[4],
                  fontSize: typography.sizes.base,
                  borderWidth: 2,
                  borderColor: colors.bloomPink,
                  borderRadius: borderRadius.lg,
                  backgroundColor: colors.surface,
                  color: colors.textPrimary,
                  marginBottom: spacing[4],
                  fontFamily: typography.body,
                }}
              />
            ) : (
              <TextInput
                style={styles.input}
                value={formData.email}
                onChangeText={(text) => setFormData({ ...formData, email: text })}
                placeholder="your@email.com"
                placeholderTextColor={colors.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            )}
            
            <Text style={styles.label}>Password</Text>
            {Platform.OS === 'web' ? (
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="Create a password"
                style={{
                  width: '100%',
                  padding: spacing[4],
                  fontSize: typography.sizes.base,
                  borderWidth: 2,
                  borderColor: colors.bloomPink,
                  borderRadius: borderRadius.lg,
                  backgroundColor: colors.surface,
                  color: colors.textPrimary,
                  fontFamily: typography.body,
                }}
              />
            ) : (
              <TextInput
                style={styles.input}
                value={formData.password}
                onChangeText={(text) => setFormData({ ...formData, password: text })}
                placeholder="Create a password"
                placeholderTextColor={colors.textMuted}
                secureTextEntry
              />
            )}
          </View>
        );
      case 2:
        return (
          <View style={styles.formContent}>
            <Text style={styles.label}>Your Due Date</Text>
            {Platform.OS === 'web' ? (
              <input
                type="date"
                value={formData.dueDate ? formData.dueDate.toISOString().split('T')[0] : ''}
                onChange={(e) => {
                  const date = e.target.value ? new Date(e.target.value + 'T00:00:00') : null;
                  setFormData({ ...formData, dueDate: date });
                }}
                min={new Date().toISOString().split('T')[0]}
                max={new Date(Date.now() + 280 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}
                style={{
                  width: '100%',
                  padding: spacing[4],
                  fontSize: typography.sizes.base,
                  borderWidth: 2,
                  borderColor: colors.bloomLavender,
                  borderRadius: borderRadius.lg,
                  backgroundColor: colors.surface,
                  color: colors.textPrimary,
                  cursor: 'pointer',
                  fontFamily: typography.body,
                }}
              />
            ) : (
              <>
                <TouchableOpacity 
                  style={styles.dateButton}
                  onPress={() => setShowDatePicker(true)}
                >
                  <View style={styles.dateIconCircle}>
                    <Ionicons name="calendar" size={24} color={colors.bloomLavender} />
                  </View>
                  <Text style={[
                    styles.dateButtonText,
                    formData.dueDate && styles.dateButtonTextSelected
                  ]}>
                    {formatDate(formData.dueDate)}
                  </Text>
                </TouchableOpacity>
                
                {showDatePicker && (
                  <DateTimePicker
                    value={formData.dueDate || new Date()}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={onDateChange}
                    minimumDate={new Date()}
                    maximumDate={new Date(Date.now() + 280 * 24 * 60 * 60 * 1000)}
                  />
                )}
              </>
            )}
          </View>
        );
      case 3:
        return (
          <View style={styles.formContent}>
            <Text style={styles.label}>Fitness Level</Text>
            <View style={styles.levelOptions}>
              {['beginner', 'intermediate', 'advanced'].map((level) => (
                <TouchableOpacity
                  key={level}
                  style={[
                    styles.levelOption,
                    formData.fitnessLevel === level && styles.levelOptionSelected,
                  ]}
                  onPress={() => setFormData({ ...formData, fitnessLevel: level })}
                >
                  <Text
                    style={[
                      styles.levelText,
                      formData.fitnessLevel === level && styles.levelTextSelected,
                    ]}
                  >
                    {level.charAt(0).toUpperCase() + level.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );
      case 4:
        return (
          <View style={styles.formContent}>
            <Text style={styles.label}>Your Goals</Text>
            <Text style={styles.labelSubtitle}>Select all that apply</Text>
            <View style={styles.goalOptions}>
              {['Stay active', 'Build strength', 'Prepare for birth', 'Pain relief'].map(
                (goal) => (
                  <TouchableOpacity
                    key={goal}
                    style={[
                      styles.goalOption,
                      formData.goals.includes(goal) && styles.goalOptionSelected,
                    ]}
                    onPress={() => {
                      const goals = formData.goals.includes(goal)
                        ? formData.goals.filter((g) => g !== goal)
                        : [...formData.goals, goal];
                      setFormData({ ...formData, goals });
                    }}
                  >
                    <Ionicons 
                      name={formData.goals.includes(goal) ? "checkmark-circle" : "ellipse-outline"} 
                      size={20} 
                      color={formData.goals.includes(goal) ? colors.bloomPink : colors.neutral[300]} 
                    />
                    <Text
                      style={[
                        styles.goalText,
                        formData.goals.includes(goal) && styles.goalTextSelected,
                      ]}
                    >
                      {goal}
                    </Text>
                  </TouchableOpacity>
                )
              )}
            </View>
          </View>
        );
      default:
        console.log('=== DEFAULT CASE - step:', step, '===');
        return (
          <View style={styles.formContent}>
            <Text style={styles.welcomeTitle}>Setting up...</Text>
            <Text style={styles.welcomeSubtitle}>Please wait while we prepare your profile</Text>
          </View>
        );
    }
  };

  const canProceed = () => {
    switch (step) {
      case 1:
        return formData.email && formData.password && formData.password.length >= 6;
      case 2:
        return formData.dueDate !== null;
      default:
        return true;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="default" />
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Progress Indicator */}
        <View style={styles.progressContainer}>
          {[0, 1, 2, 3, 4].map((i) => (
            <View
              key={i}
              style={[
                styles.progressDot,
                i <= step && styles.progressDotActive,
              ]}
            />
          ))}
        </View>

        {/* Content */}
        {renderStep()}

        {/* Navigation Buttons */}
        <View style={styles.buttonContainer}>
          {step > 0 && (
            <TouchableOpacity style={styles.buttonSecondary} onPress={prevStep}>
              <Text style={styles.buttonSecondaryText}>Back</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[
              styles.button,
              !canProceed() && styles.buttonDisabled,
            ]}
            onPress={() => {
              console.log('=== BUTTON PRESSED ===');
              console.log('Step:', step);
              console.log('isSaving:', isSaving);
              
              if (isSaving || !canProceed()) {
                console.log('Skipping - already saving or cannot proceed');
                return;
              }
              
              if (step < 4) {
                console.log('Incrementing step to:', step + 1);
                setStep(step + 1);
              } else {
                console.log('=== CALLING SAVEUSER ===');
                saveUser();
              }
            }}
          >
            <Text style={styles.buttonText}>
              {isSaving ? 'SAVING...' : step === 4 ? 'GET STARTED' : 'Continue'}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  keyboardContainer: {
    flex: 1,
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing[5],
    gap: spacing[2],
  },
  progressDot: {
    width: spacing[2],
    height: spacing[2],
    borderRadius: spacing[1],
    backgroundColor: colors.neutral[200],
  },
  progressDotActive: {
    width: spacing[6],
    backgroundColor: colors.bloomPink,
    borderRadius: spacing[1],
  },
  welcomeContent: {
    flex: 1,
    paddingHorizontal: spacing[6],
    justifyContent: 'center',
    alignItems: 'center',
  },
  welcomeIconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.pink[100],
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing[6],
  },
  welcomeTitle: {
    fontSize: typography.sizes['2xl'],
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing[2],
    fontFamily: typography.display,
  },
  welcomeSubtitle: {
    fontSize: typography.sizes.base,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing[6],
    fontFamily: typography.body,
  },
  welcomeDescription: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    fontFamily: typography.body,
  },
  formContent: {
    flex: 1,
    paddingHorizontal: spacing[5] * 2,
    justifyContent: 'center',
  },
  label: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing[3],
    fontFamily: typography.body,
  },
  labelSubtitle: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
    marginBottom: spacing[4],
    marginTop: -spacing[2],
    fontFamily: typography.body,
  },
  input: {
    borderWidth: 2,
    borderColor: colors.bloomPink,
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    fontSize: typography.sizes.base,
    backgroundColor: colors.surface,
    color: colors.textPrimary,
    marginBottom: spacing[4],
    fontFamily: typography.body,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.bloomLavender,
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    backgroundColor: colors.surface,
    gap: spacing[3],
  },
  dateIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.lavender[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  dateButtonText: {
    fontSize: typography.sizes.base,
    color: colors.textMuted,
    fontFamily: typography.body,
  },
  dateButtonTextSelected: {
    color: colors.textPrimary,
    fontWeight: '600',
  },
  levelOptions: {
    gap: spacing[3],
  },
  levelOption: {
    padding: spacing[4],
    borderWidth: 2,
    borderColor: colors.neutral[200],
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    backgroundColor: colors.surface,
  },
  levelOptionSelected: {
    borderColor: colors.bloomMint,
    backgroundColor: colors.mint[50],
  },
  levelText: {
    fontSize: typography.sizes.base,
    color: colors.textSecondary,
    fontFamily: typography.body,
  },
  levelTextSelected: {
    color: colors.mint[600],
    fontWeight: '700',
  },
  goalOptions: {
    gap: spacing[3],
  },
  goalOption: {
    flexDirection: 'row',
    padding: spacing[4],
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.neutral[200],
  },
  goalOptionSelected: {
    backgroundColor: colors.pink[50],
    borderColor: colors.bloomPink,
  },
  goalText: {
    fontSize: typography.sizes.base,
    color: colors.textSecondary,
    fontWeight: '500',
    marginLeft: spacing[3],
    fontFamily: typography.body,
  },
  goalTextSelected: {
    color: colors.bloomPink,
    fontWeight: '600',
  },
  buttonContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing[5] * 2,
    paddingBottom: spacing[5] * 2,
    gap: spacing[3],
  },
  button: {
    flex: 1,
    padding: spacing[4],
    borderRadius: borderRadius.full,
    alignItems: 'center',
    backgroundColor: colors.bloomPink,
    ...shadows.md,
  },
  buttonSecondary: {
    flex: 1,
    padding: spacing[4],
    borderRadius: borderRadius.full,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.neutral[200],
  },
  buttonSecondaryText: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.textSecondary,
    fontFamily: typography.body,
  },
  buttonDisabled: {
    backgroundColor: colors.neutral[300],
  },
  buttonText: {
    fontSize: typography.sizes.base,
    fontWeight: '700',
    color: colors.white,
    fontFamily: typography.body,
  },
});
