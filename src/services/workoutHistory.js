/**
 * Workout History Service
 * Manages tracking of completed workouts in Supabase
 */

import { supabase } from './supabase';

// Track completed workout session
export const trackWorkoutSession = async (workoutData, completedExercises = []) => {
  try {
    if (!supabase || !supabase.auth) {
      console.log('Supabase not configured - skipping workout tracking');
      return { success: false, error: 'Supabase not configured' };
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      console.log('No user logged in - skipping workout tracking');
      return { success: false, error: 'Not authenticated' };
    }

    const { data, error } = await supabase
      .from('user_workout_sessions')
      .insert({
        user_id: user.id,
        workout_data: workoutData,
        completed_at: new Date().toISOString()
      });

    if (error) {
      console.error('Error tracking workout session:', error);
      return { success: false, error };
    }

    console.log('Workout session tracked successfully');
    return { success: true, data };

  } catch (error) {
    console.error('Error in trackWorkoutSession:', error);
    return { success: false, error: error.message };
  }
};

// Get user's workout history
export const getUserWorkoutHistory = async (limit = 10, offset = 0) => {
  try {
    if (!supabase || !supabase.auth) {
      console.log('Supabase not configured');
      return { data: [], error: 'Supabase not configured' };
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      console.log('No user logged in');
      return { data: [], error: 'Not authenticated' };
    }

    const { data, error } = await supabase
      .from('user_workout_sessions')
      .select('*')
      .eq('user_id', user.id)
      .order('completed_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      console.error('Error fetching workout history:', error);
      return { data: [], error };
    }

    return { data: data || [], error: null };

  } catch (error) {
    console.error('Error in getUserWorkoutHistory:', error);
    return { data: [], error: error.message };
  }
};

// Calculate workout statistics
export const getWorkoutStatistics = async () => {
  try {
    if (!supabase || !supabase.auth) {
      return { data: null, error: 'Supabase not configured' };
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { data: null, error: 'Not authenticated' };
    }

    // Count total workouts
    const { data: totalWorkouts } = await supabase
      .from('user_workout_sessions')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id);

    // Count workouts in last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const { data: recentWorkouts } = await supabase
      .from('user_workout_sessions')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .gte('completed_at', sevenDaysAgo.toISOString());

    return {
      data: {
        totalWorkouts: totalWorkouts?.count || 0,
        recentWorkouts: recentWorkouts?.count || 0,
        streak: calculateStreak(user.id)
      },
      error: null
    };

  } catch (error) {
    console.error('Error in getWorkoutStatistics:', error);
    return { data: null, error: error.message };
  }
};

// Calculate workout streak
const calculateStreak = async (userId) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user || user.id !== userId) {
      return 0;
    }

    const { data: workouts } = await supabase
      .from('user_workout_sessions')
      .select('completed_at')
      .eq('user_id', userId)
      .order('completed_at', { ascending: true });

    if (!workouts || workouts.length === 0) {
      return 0;
    }

    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    // Check if today's workout is completed
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const lastWorkout = new Date(workouts[0].completed_at);
    lastWorkout.setHours(0, 0, 0, 0);

    if (lastWorkout.getTime() === today.getTime()) {
      streak = 1;
    } else if (lastWorkout.getTime() === new Date(today.getTime() - 86400000).getTime()) {
      streak = 1;
      currentDate = new Date(today.getTime() - 86400000);
    } else {
      return 0;
    }

    // Count consecutive days going backward
    for (let i = 1; i < workouts.length; i++) {
      const workoutDate = new Date(workouts[i].completed_at);
      workoutDate.setHours(0, 0, 0, 0);

      if (workoutDate.getTime() === currentDate.getTime() - 86400000) {
        streak++;
        currentDate = new Date(currentDate.getTime() - 86400000);
      } else {
        break;
      }
    }

    return streak;

  } catch (error) {
    console.error('Error calculating streak:', error);
    return 0;
  }
};

export default {
  trackWorkoutSession,
  getUserWorkoutHistory,
  getWorkoutStatistics
};
