import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Configure how notifications are handled when app is running
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

class NotificationService {
  constructor() {
    this.expoPushToken = null;
    this.isPermissionGranted = false;
  }

  async initialize() {
    try {
      // Request permissions
      const permission = await this.requestPermissions();
      this.isPermissionGranted = permission;

      if (permission && Device.isDevice) {
        // Get push token for remote notifications
        const token = await this.registerForPushNotificationsAsync();
        this.expoPushToken = token;
      }

      return { success: true, token: this.expoPushToken };
    } catch (error) {
      console.error('Error initializing notifications:', error);
      return { success: false, error: error.message };
    }
  }

  async requestPermissions() {
    try {
      if (Platform.OS === 'web') {
        // Web notifications require user gesture and have different API
        if ('Notification' in window) {
          const permission = await Notification.requestPermission();
          return permission === 'granted';
        }
        return false;
      }

      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      return finalStatus === 'granted';
    } catch (error) {
      console.error('Error requesting permissions:', error);
      return false;
    }
  }

  async registerForPushNotificationsAsync() {
    try {
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'default',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#FF231F7C',
        });
      }

      if (!Device.isDevice) {
        console.log('Must use physical device for Push Notifications');
        return null;
      }

      const token = await Notifications.getExpoPushTokenAsync({
        projectId: Constants.expoConfig?.extra?.eas?.projectId || 'your-project-id',
      });

      return token.data;
    } catch (error) {
      console.error('Error getting push token:', error);
      return null;
    }
  }

  async scheduleWorkoutReminder(time = '09:00', enabled = true) {
    try {
      // Cancel existing workout reminders
      await this.cancelNotificationsByTag('workout-reminder');

      if (!enabled) return { success: true };

      if (Platform.OS === 'web') {
        // Store reminder preference for web
        await AsyncStorage.setItem('workout_reminder', JSON.stringify({ time, enabled }));
        return { success: true, message: 'Web reminder saved (demo)' };
      }

      // Parse time (format: "HH:MM")
      const [hours, minutes] = time.split(':').map(Number);

      // Schedule daily workout reminder
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '🤰 Time for your workout!',
          body: 'A gentle workout designed for your pregnancy week will help you feel amazing today.',
          data: { type: 'workout-reminder', screen: 'PreWorkout' },
        },
        trigger: {
          hour: hours,
          minute: minutes,
          repeats: true,
        },
      });

      // Store notification ID for future cancellation
      const reminderData = {
        notificationId,
        time,
        enabled: true,
        type: 'workout-reminder'
      };
      
      await AsyncStorage.setItem('workout_reminder', JSON.stringify(reminderData));

      return { success: true, notificationId };
    } catch (error) {
      console.error('Error scheduling workout reminder:', error);
      return { success: false, error: error.message };
    }
  }

  async scheduleWeeklyUpdate(dayOfWeek = 1, time = '08:00', enabled = true) {
    try {
      // Cancel existing weekly updates
      await this.cancelNotificationsByTag('weekly-update');

      if (!enabled) return { success: true };

      if (Platform.OS === 'web') {
        await AsyncStorage.setItem('weekly_update', JSON.stringify({ dayOfWeek, time, enabled }));
        return { success: true, message: 'Web weekly update saved (demo)' };
      }

      // Parse time
      const [hours, minutes] = time.split(':').map(Number);

      // Schedule weekly update (Monday = 1, Sunday = 7)
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '📅 Your weekly update is here!',
          body: 'See what\'s happening with your body this week and get new tips for a healthy pregnancy.',
          data: { type: 'weekly-update', screen: 'WeekView' },
        },
        trigger: {
          weekday: dayOfWeek,
          hour: hours,
          minute: minutes,
          repeats: true,
        },
      });

      const updateData = {
        notificationId,
        dayOfWeek,
        time,
        enabled: true,
        type: 'weekly-update'
      };

      await AsyncStorage.setItem('weekly_update', JSON.stringify(updateData));

      return { success: true, notificationId };
    } catch (error) {
      console.error('Error scheduling weekly update:', error);
      return { success: false, error: error.message };
    }
  }

  async schedulePainReliefReminder(enabled = true) {
    try {
      await this.cancelNotificationsByTag('pain-relief');

      if (!enabled) return { success: true };

      if (Platform.OS === 'web') {
        await AsyncStorage.setItem('pain_relief_reminder', JSON.stringify({ enabled }));
        return { success: true, message: 'Web pain relief reminder saved (demo)' };
      }

      // Schedule pain relief reminder every 3 days at 2 PM
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '💆‍♀️ Time for some relief',
          body: 'Take a few minutes for gentle stretches to ease pregnancy discomfort.',
          data: { type: 'pain-relief', screen: 'PainRelief' },
        },
        trigger: {
          seconds: 60 * 60 * 24 * 3, // 3 days
          repeats: true,
        },
      });

      const reminderData = {
        notificationId,
        enabled: true,
        type: 'pain-relief'
      };

      await AsyncStorage.setItem('pain_relief_reminder', JSON.stringify(reminderData));

      return { success: true, notificationId };
    } catch (error) {
      console.error('Error scheduling pain relief reminder:', error);
      return { success: false, error: error.message };
    }
  }

  async cancelNotificationsByTag(tag) {
    try {
      if (Platform.OS === 'web') {
        // Clear from localStorage
        await AsyncStorage.removeItem(tag.replace('-', '_'));
        return { success: true };
      }

      // Get stored notification data
      const storedData = await AsyncStorage.getItem(tag.replace('-', '_'));
      if (storedData) {
        const data = JSON.parse(storedData);
        if (data.notificationId) {
          await Notifications.cancelScheduledNotificationAsync(data.notificationId);
        }
      }

      // Also cancel all scheduled notifications of this type
      const allNotifications = await Notifications.getAllScheduledNotificationsAsync();
      const notificationsToCancel = allNotifications.filter(
        notif => notif.content.data?.type === tag
      );

      for (const notif of notificationsToCancel) {
        await Notifications.cancelScheduledNotificationAsync(notif.identifier);
      }

      return { success: true };
    } catch (error) {
      console.error(`Error canceling ${tag} notifications:`, error);
      return { success: false, error: error.message };
    }
  }

  async cancelAllNotifications() {
    try {
      if (Platform.OS === 'web') {
        // Clear all notification preferences
        await AsyncStorage.multiRemove([
          'workout_reminder',
          'weekly_update', 
          'pain_relief_reminder'
        ]);
        return { success: true };
      }

      await Notifications.cancelAllScheduledNotificationsAsync();
      
      // Clear stored data
      await AsyncStorage.multiRemove([
        'workout_reminder',
        'weekly_update',
        'pain_relief_reminder'
      ]);

      return { success: true };
    } catch (error) {
      console.error('Error canceling all notifications:', error);
      return { success: false, error: error.message };
    }
  }

  async getScheduledNotifications() {
    try {
      if (Platform.OS === 'web') {
        // Return stored preferences for web
        const workoutReminder = await AsyncStorage.getItem('workout_reminder');
        const weeklyUpdate = await AsyncStorage.getItem('weekly_update');
        const painReliefReminder = await AsyncStorage.getItem('pain_relief_reminder');

        return {
          success: true,
          notifications: {
            workoutReminder: workoutReminder ? JSON.parse(workoutReminder) : null,
            weeklyUpdate: weeklyUpdate ? JSON.parse(weeklyUpdate) : null,
            painReliefReminder: painReliefReminder ? JSON.parse(painReliefReminder) : null,
          }
        };
      }

      const notifications = await Notifications.getAllScheduledNotificationsAsync();
      return { success: true, notifications };
    } catch (error) {
      console.error('Error getting scheduled notifications:', error);
      return { success: false, error: error.message };
    }
  }

  async handleNotificationResponse(response) {
    try {
      const { notification } = response;
      const data = notification.request.content.data;

      // Return navigation instructions based on notification type
      if (data?.screen) {
        return {
          shouldNavigate: true,
          screen: data.screen,
          params: data.params || {}
        };
      }

      return { shouldNavigate: false };
    } catch (error) {
      console.error('Error handling notification response:', error);
      return { shouldNavigate: false };
    }
  }

  // Web-specific notification (fallback)
  async showWebNotification(title, body, options = {}) {
    if (Platform.OS !== 'web' || !('Notification' in window)) {
      return { success: false, error: 'Web notifications not supported' };
    }

    try {
      if (Notification.permission === 'granted') {
        new Notification(title, {
          body,
          icon: '/favicon.ico',
          tag: options.tag || 'pregnancy-companion',
          ...options
        });
        return { success: true };
      } else {
        return { success: false, error: 'Permission not granted' };
      }
    } catch (error) {
      console.error('Error showing web notification:', error);
      return { success: false, error: error.message };
    }
  }
}

// Export singleton instance
export const notificationService = new NotificationService();

// Utility functions
export const formatNotificationTime = (time) => {
  const [hours, minutes] = time.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const formattedHours = hours % 12 || 12;
  return `${formattedHours}:${minutes.toString().padStart(2, '0')} ${period}`;
};

export const getDayName = (dayOfWeek) => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[dayOfWeek - 1] || 'Monday';
};