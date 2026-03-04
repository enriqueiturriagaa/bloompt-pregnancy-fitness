import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Switch,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../services/supabase';
import { subscriptionService } from '../services/subscription';
import { notificationService, formatNotificationTime } from '../services/notifications';

// BloomPT Theme
import theme from '../theme';
const { colors, typography, spacing, borderRadius, shadows } = theme;

const ProfileScreen = ({ navigation }) => {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [notifications, setNotifications] = useState(true);
  const [reminderTime, setReminderTime] = useState('9:00 AM');
  const [loading, setLoading] = useState(true);
  const [isPremium, setIsPremium] = useState(false);
  const [subscriptionLoading, setSubscriptionLoading] = useState(false);
  const [workoutReminders, setWorkoutReminders] = useState(true);
  const [weeklyUpdates, setWeeklyUpdates] = useState(true);
  const [painReliefReminders, setPainReliefReminders] = useState(true);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user) {
        setUser(session.user);
        
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();
        
        if (profile) {
          setUserProfile(profile);
        }
      }
      
      const storedPrefs = await AsyncStorage.getItem('userPreferences');
      if (storedPrefs) {
        const prefs = JSON.parse(storedPrefs);
        setNotifications(prefs.notifications ?? true);
        setReminderTime(prefs.reminderTime ?? '9:00 AM');
      }

      const premiumStatus = await subscriptionService.checkPremiumStatus();
      setIsPremium(premiumStatus);

      const notificationPrefs = await notificationService.getScheduledNotifications();
      if (notificationPrefs.success) {
        const { notifications: notifs } = notificationPrefs;
        setWorkoutReminders(notifs.workoutReminder?.enabled ?? true);
        setWeeklyUpdates(notifs.weeklyUpdate?.enabled ?? true);
        setPainReliefReminders(notifs.painReliefReminder?.enabled ?? true);
      }
    } catch (error) {
      console.error('Error loading user:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            try {
              await supabase.auth.signOut();
              await AsyncStorage.removeItem('user');
              await AsyncStorage.removeItem('userPreferences');
              navigation.reset({
                index: 0,
                routes: [{ name: 'Onboarding' }],
              });
            } catch (error) {
              console.error('Error signing out:', error);
              Alert.alert('Error', 'Failed to sign out. Please try again.');
            }
          },
        },
      ]
    );
  };

  const toggleNotifications = async (value) => {
    setNotifications(value);
    const prefs = { notifications: value, reminderTime };
    await AsyncStorage.setItem('userPreferences', JSON.stringify(prefs));
  };

  const toggleWorkoutReminders = async (value) => {
    setWorkoutReminders(value);
    try {
      await notificationService.scheduleWorkoutReminder(reminderTime, value);
    } catch (error) {
      console.error('Error toggling workout reminders:', error);
      Alert.alert('Error', 'Failed to update workout reminders');
    }
  };

  const toggleWeeklyUpdates = async (value) => {
    setWeeklyUpdates(value);
    try {
      await notificationService.scheduleWeeklyUpdate(1, '08:00', value);
    } catch (error) {
      console.error('Error toggling weekly updates:', error);
      Alert.alert('Error', 'Failed to update weekly updates');
    }
  };

  const togglePainReliefReminders = async (value) => {
    setPainReliefReminders(value);
    try {
      await notificationService.schedulePainReliefReminder(value);
    } catch (error) {
      console.error('Error toggling pain relief reminders:', error);
      Alert.alert('Error', 'Failed to update pain relief reminders');
    }
  };

  const calculateDueDate = () => {
    if (userProfile?.due_date) {
      const dueDate = new Date(userProfile.due_date);
      return dueDate.toLocaleDateString('en-US', { 
        month: 'long', 
        day: 'numeric', 
        year: 'numeric' 
      });
    }
    return 'Not set';
  };

  const calculateCurrentWeek = () => {
    if (userProfile?.due_date) {
      const dueDate = new Date(userProfile.due_date);
      const today = new Date();
      const diffTime = dueDate - today;
      const diffWeeks = Math.ceil(diffTime / (1000 * 60 * 60 * 24 * 7));
      return Math.max(1, 40 - diffWeeks + 1);
    }
    return userProfile?.current_week || 1;
  };

  const getTrimester = () => {
    const week = calculateCurrentWeek();
    if (week <= 13) return '1st Trimester';
    if (week <= 26) return '2nd Trimester';
    return '3rd Trimester';
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Ionicons name="heart" size={50} color={colors.bloomPink} />
          <Text style={styles.loadingText}>Loading profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={28} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile & Settings</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.contentContainer}>
        {/* User Info Card */}
        <View style={styles.card}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={40} color={colors.bloomNavy} />
            </View>
          </View>
          <Text style={styles.userName}>
            {userProfile?.name || user?.email?.split('@')[0] || 'Mom-to-be'}
          </Text>
          <Text style={styles.userEmail}>{user?.email || 'Local user'}</Text>
          
          <View style={styles.pregnancyInfo}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Current Week</Text>
              <Text style={styles.infoValue}>{calculateCurrentWeek()}</Text>
            </View>
            <View style={styles.infoDivider} />
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Trimester</Text>
              <Text style={styles.infoValue}>{getTrimester()}</Text>
            </View>
            <View style={styles.infoDivider} />
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Due Date</Text>
              <Text style={styles.infoValueSmall}>{calculateDueDate()}</Text>
            </View>
          </View>
        </View>

        {/* Workout Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Workout Preferences</Text>
          
          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Ionicons name="fitness-outline" size={24} color={colors.bloomNavy} />
              <Text style={styles.settingText}>Fitness Level</Text>
            </View>
            <View style={styles.settingRight}>
              <Text style={styles.settingValue}>{userProfile?.fitness_level || 'Beginner'}</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.neutral[300]} />
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Ionicons name="time-outline" size={24} color={colors.bloomNavy} />
              <Text style={styles.settingText}>Preferred Duration</Text>
            </View>
            <View style={styles.settingRight}>
              <Text style={styles.settingValue}>15-30 min</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.neutral[300]} />
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Ionicons name="body-outline" size={24} color={colors.bloomNavy} />
              <Text style={styles.settingText}>Pain Areas</Text>
            </View>
            <View style={styles.settingRight}>
              <Text style={styles.settingValue}>{userProfile?.pain_areas?.length || 0} selected</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.neutral[300]} />
            </View>
          </TouchableOpacity>
        </View>

        {/* Notifications */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notifications</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Ionicons name="fitness-outline" size={24} color={colors.bloomNavy} />
              <Text style={styles.settingText}>Workout Reminders</Text>
            </View>
            <Switch
              value={workoutReminders}
              onValueChange={toggleWorkoutReminders}
              trackColor={{ false: colors.neutral[200], true: colors.bloomNavy }}
              thumbColor={workoutReminders ? colors.white : colors.neutral[100]}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Ionicons name="calendar-outline" size={24} color={colors.bloomNavy} />
              <Text style={styles.settingText}>Weekly Updates</Text>
            </View>
            <Switch
              value={weeklyUpdates}
              onValueChange={toggleWeeklyUpdates}
              trackColor={{ false: colors.neutral[200], true: colors.bloomNavy }}
              thumbColor={weeklyUpdates ? colors.white : colors.neutral[100]}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Ionicons name="medkit-outline" size={24} color={colors.bloomNavy} />
              <Text style={styles.settingText}>Pain Relief Reminders</Text>
            </View>
            <Switch
              value={painReliefReminders}
              onValueChange={togglePainReliefReminders}
              trackColor={{ false: colors.neutral[200], true: colors.bloomNavy }}
              thumbColor={painReliefReminders ? colors.white : colors.neutral[100]}
            />
          </View>

          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Ionicons name="alarm-outline" size={24} color={colors.bloomNavy} />
              <Text style={styles.settingText}>Reminder Time</Text>
            </View>
            <View style={styles.settingRight}>
              <Text style={styles.settingValue}>{formatNotificationTime(reminderTime)}</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.neutral[300]} />
            </View>
          </TouchableOpacity>
        </View>

        {/* Subscription */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Subscription</Text>
          
          <View style={[
            styles.subscriptionCard,
            isPremium && styles.subscriptionCardPremium
          ]}>
            <View style={styles.subscriptionHeader}>
              <Ionicons name="star" size={24} color={isPremium ? colors.bloomMint : colors.warning} />
              <Text style={styles.subscriptionTitle}>
                {isPremium ? 'Premium Plan' : 'Free Plan'}
              </Text>
            </View>
            <Text style={styles.subscriptionDesc}>
              {isPremium 
                ? 'You have unlimited access to all premium features'
                : 'Upgrade to Premium for unlimited workouts and personalized content'
              }
            </Text>
            <TouchableOpacity 
              style={[
                styles.upgradeButton,
                isPremium && styles.upgradeButtonPremium
              ]}
              onPress={() => navigation.navigate('Subscription')}
            >
              <Text style={[
                styles.upgradeButtonText,
                isPremium && styles.upgradeButtonTextPremium
              ]}>
                {isPremium ? 'Manage Subscription' : 'Upgrade to Premium'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Account */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          
          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Ionicons name="lock-closed-outline" size={24} color={colors.bloomNavy} />
              <Text style={styles.settingText}>Change Password</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.neutral[300]} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Ionicons name="document-text-outline" size={24} color={colors.bloomNavy} />
              <Text style={styles.settingText}>Privacy Policy</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.neutral[300]} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Ionicons name="help-circle-outline" size={24} color={colors.bloomNavy} />
              <Text style={styles.settingText}>Help & Support</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.neutral[300]} />
          </TouchableOpacity>
        </View>

        {/* Sign Out */}
        <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
          <Ionicons name="log-out-outline" size={24} color={colors.error} />
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>

        <Text style={styles.versionText}>Version 1.0.0</Text>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: typography.sizes.base,
    color: colors.textSecondary,
    fontFamily: typography.body,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: spacing[4],
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing[6],
    alignItems: 'center',
    marginBottom: spacing[6],
    ...shadows.sm,
  },
  avatarContainer: {
    marginBottom: spacing[3],
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.pink[50],
    justifyContent: 'center',
    alignItems: 'center',
  },
  userName: {
    fontSize: typography.sizes['2xl'],
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing[1],
    fontFamily: typography.display,
  },
  userEmail: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginBottom: spacing[5],
    fontFamily: typography.body,
  },
  pregnancyInfo: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    paddingTop: spacing[4],
    borderTopWidth: 1,
    borderTopColor: colors.neutral[100],
  },
  infoItem: {
    alignItems: 'center',
    flex: 1,
  },
  infoLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginBottom: spacing[1],
    fontFamily: typography.body,
  },
  infoValue: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.bloomNavy,
    fontFamily: typography.body,
  },
  infoValueSmall: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.bloomNavy,
    fontFamily: typography.body,
  },
  infoDivider: {
    width: 1,
    backgroundColor: colors.neutral[100],
  },
  section: {
    marginBottom: spacing[6],
  },
  sectionTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing[3],
    fontFamily: typography.body,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing[4],
    borderRadius: borderRadius.lg,
    marginBottom: spacing[2],
    ...shadows.xs,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingText: {
    fontSize: typography.sizes.base,
    color: colors.textPrimary,
    marginLeft: spacing[3],
    fontFamily: typography.body,
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingValue: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
    marginRight: spacing[2],
    fontFamily: typography.body,
  },
  subscriptionCard: {
    backgroundColor: colors.neutral[50],
    borderRadius: borderRadius.lg,
    padding: spacing[5],
    borderWidth: 1,
    borderColor: colors.neutral[200],
  },
  subscriptionCardPremium: {
    backgroundColor: colors.mint[50],
    borderColor: colors.bloomMint,
  },
  subscriptionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing[2],
  },
  subscriptionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.textPrimary,
    marginLeft: spacing[2],
    fontFamily: typography.body,
  },
  subscriptionDesc: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginBottom: spacing[4],
    lineHeight: 20,
    fontFamily: typography.body,
  },
  upgradeButton: {
    backgroundColor: colors.bloomNavy,
    borderRadius: borderRadius.full,
    padding: spacing[3] + 2,
    alignItems: 'center',
    ...shadows.md,
  },
  upgradeButtonText: {
    color: colors.white,
    fontSize: typography.sizes.base,
    fontWeight: '600',
    fontFamily: typography.body,
  },
  upgradeButtonPremium: {
    backgroundColor: colors.bloomMint,
  },
  upgradeButtonTextPremium: {
    color: colors.white,
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    padding: spacing[4],
    borderRadius: borderRadius.lg,
    marginBottom: spacing[4],
    ...shadows.xs,
  },
  signOutText: {
    fontSize: typography.sizes.base,
    color: colors.error,
    marginLeft: spacing[2],
    fontWeight: '500',
    fontFamily: typography.body,
  },
  versionText: {
    textAlign: 'center',
    fontSize: typography.sizes.xs,
    color: colors.neutral[400],
    marginBottom: spacing[8],
    fontFamily: typography.body,
  },
});

export default ProfileScreen;
