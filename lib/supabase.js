import { createClient } from '@supabase/supabase-js';

// These will need to be added to app config or environment variables
const supabaseUrl = 'https://your-project.supabase.co';
const supabaseAnonKey = 'your-anon-key-here';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    // Redirect to app after authentication
    redirectTo: 'yourapp://auth',
    // Automatically refresh tokens
    autoRefreshToken: true,
    // Persist session in storage
    persistSession: true,
    // Detect session changes
    detectSessionInUrl: false,
  },
});

// Helper functions for common operations
export const authHelpers = {
  // Sign up with email
  signUp: async (email, password, options = {}) => {
    return await supabase.auth.signUp({
      email,
      password,
      options,
    });
  },

  // Sign in with email
  signIn: async (email, password) => {
    return await supabase.auth.signInWithPassword({
      email,
      password,
    });
  },

  // Sign out
  signOut: async () => {
    return await supabase.auth.signOut();
  },

  // Get current user
  getCurrentUser: () => {
    return supabase.auth.getUser();
  },

  // Listen to auth changes
  onAuthStateChange: (callback) => {
    return supabase.auth.onAuthStateChange(callback);
  },
};

// Database helpers
export const dbHelpers = {
  // Get user profile
  getUserProfile: async (userId) => {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .single();
    
    return { data, error };
  },

  // Update user profile
  updateUserProfile: async (userId, updates) => {
    const { data, error } = await supabase
      .from('user_profiles')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', userId);
    
    return { data, error };
  },

  // Get exercises by category
  getExercisesByCategory: async (categoryId) => {
    const { data, error } = await supabase
      .from('exercises')
      .select(`
        *,
        exercise_categories(name, color_hex)
      `)
      .eq('category_id', categoryId);
    
    return { data, error };
  },

  // Get workout template with exercises
  getWorkoutTemplate: async (workoutId) => {
    const { data, error } = await supabase
      .from('workout_templates')
      .select(`
        *,
        workout_exercises(
          *,
          exercises(*)
        )
      `)
      .eq('id', workoutId)
      .single();
    
    return { data, error };
  },

  // Get workouts for current week
  getWorkoutsForWeek: async (weekNumber, trimester) => {
    const { data, error } = await supabase
      .from('workout_templates')
      .select('*')
      .eq('trimester', trimester)
      .contains('week_range', [weekNumber]);
    
    return { data, error };
  },

  // Get weekly content
  getWeeklyContent: async (weekNumber) => {
    const { data, error } = await supabase
      .from('weekly_content')
      .select('*')
      .eq('week_number', weekNumber)
      .single();
    
    return { data, error };
  },

  // Save workout session
  saveWorkoutSession: async (sessionData) => {
    const { data, error } = await supabase
      .from('user_workout_sessions')
      .insert(sessionData);
    
    return { data, error };
  },

  // Save daily check-in
  saveDailyCheckin: async (checkinData) => {
    const { data, error } = await supabase
      .from('daily_checkins')
      .upsert(checkinData, { onConflict: 'user_id,date' });
    
    return { data, error };
  },

  // Get pain relief sequences
  getPainReliefSequences: async (painArea) => {
    const { data, error } = await supabase
      .from('pain_relief_sequences')
      .select(`
        *,
        pain_relief_exercises(
          *,
          exercises(*)
        )
      `)
      .eq('pain_area', painArea);
    
    return { data, error };
  },
};