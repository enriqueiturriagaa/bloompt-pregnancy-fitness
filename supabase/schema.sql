-- The PT Pregnancy Companion Database Schema
-- Created: 2026-03-03

-- Enable Row Level Security
ALTER DATABASE postgres SET "app.jwt_secret" TO 'your-jwt-secret-here';

-- User profiles table (extends auth.users)
CREATE TABLE user_profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT,
  first_name TEXT,
  last_name TEXT,
  due_date DATE,
  current_week INTEGER,
  fitness_level TEXT CHECK (fitness_level IN ('beginner', 'intermediate', 'advanced')),
  goals TEXT[],
  pain_points TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Exercise categories
CREATE TABLE exercise_categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  color_hex TEXT,
  icon_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Individual exercises library
CREATE TABLE exercises (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  category_id UUID REFERENCES exercise_categories(id),
  description TEXT,
  instructions TEXT,
  safety_notes TEXT,
  video_url TEXT,
  thumbnail_url TEXT,
  duration_seconds INTEGER,
  difficulty TEXT CHECK (difficulty IN ('easy', 'moderate', 'hard')),
  equipment TEXT[],
  contraindications TEXT[],
  trimesters INTEGER[] CHECK (array_length(trimesters, 1) >= 1 AND trimesters <@ ARRAY[1, 2, 3, 4]), -- 4 = postpartum
  modifications JSONB, -- {easier: [exercise_ids], harder: [exercise_ids]}
  muscle_groups TEXT[],
  pain_relief_areas TEXT[], -- for pain relief library
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Pre-built workout templates
CREATE TABLE workout_templates (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  trimester INTEGER CHECK (trimester IN (1, 2, 3, 4)), -- 4 = postpartum
  week_range INTEGER[], -- [start_week, end_week] e.g. [13, 16]
  duration_minutes INTEGER,
  difficulty TEXT CHECK (difficulty IN ('easy', 'moderate', 'hard')),
  focus_areas TEXT[], -- ['strength', 'mobility', 'cardio', 'pain_relief']
  tags TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Workout exercise relationships (workout = exercise sequence)
CREATE TABLE workout_exercises (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  workout_id UUID REFERENCES workout_templates(id) ON DELETE CASCADE,
  exercise_id UUID REFERENCES exercises(id),
  order_index INTEGER NOT NULL,
  duration_seconds INTEGER,
  reps INTEGER,
  sets INTEGER,
  rest_seconds INTEGER,
  notes TEXT,
  is_required BOOLEAN DEFAULT TRUE, -- false = optional/can be skipped
  swappable_with UUID[] -- array of exercise IDs that can replace this one
);

-- Weekly educational content
CREATE TABLE weekly_content (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  week_number INTEGER NOT NULL UNIQUE CHECK (week_number >= 1 AND week_number <= 52),
  title TEXT NOT NULL,
  body_changes TEXT,
  common_symptoms TEXT[],
  red_flags TEXT[],
  movement_tip TEXT,
  video_url TEXT,
  thumbnail_url TEXT,
  estimated_read_time INTEGER, -- minutes
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Educational articles
CREATE TABLE articles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  content TEXT,
  summary TEXT,
  category TEXT,
  tags TEXT[],
  video_url TEXT,
  thumbnail_url TEXT,
  estimated_read_time INTEGER,
  published_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User workout sessions (tracking)
CREATE TABLE user_workout_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES user_profiles(id),
  workout_id UUID REFERENCES workout_templates(id),
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE,
  pre_workout_energy INTEGER CHECK (pre_workout_energy >= 1 AND pre_workout_energy <= 5),
  pre_workout_pain_areas TEXT[],
  available_time_minutes INTEGER,
  actual_duration_minutes INTEGER,
  exercises_completed UUID[], -- array of exercise IDs completed
  exercises_skipped UUID[], -- array of exercise IDs skipped
  exercises_swapped JSONB, -- {original_id: replacement_id}
  post_workout_rating INTEGER CHECK (post_workout_rating >= 1 AND post_workout_rating <= 5),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User daily check-ins
CREATE TABLE daily_checkins (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES user_profiles(id),
  date DATE DEFAULT CURRENT_DATE,
  energy_level INTEGER CHECK (energy_level >= 1 AND energy_level <= 5),
  pain_areas TEXT[],
  pain_intensity INTEGER CHECK (pain_intensity >= 0 AND pain_intensity <= 10),
  mood TEXT,
  weight_lbs DECIMAL(5,2),
  symptoms TEXT[],
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, date)
);

-- Pain relief sequences (specific to body areas)
CREATE TABLE pain_relief_sequences (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  pain_area TEXT NOT NULL, -- 'lower_back', 'sciatica', 'round_ligament', etc.
  description TEXT,
  estimated_duration INTEGER, -- minutes
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Pain relief sequence exercises
CREATE TABLE pain_relief_exercises (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  sequence_id UUID REFERENCES pain_relief_sequences(id) ON DELETE CASCADE,
  exercise_id UUID REFERENCES exercises(id),
  order_index INTEGER NOT NULL,
  duration_seconds INTEGER,
  reps INTEGER,
  hold_seconds INTEGER,
  notes TEXT
);

-- User preferences and settings
CREATE TABLE user_preferences (
  user_id UUID REFERENCES user_profiles(id) PRIMARY KEY,
  notification_workout_reminder BOOLEAN DEFAULT TRUE,
  notification_weekly_content BOOLEAN DEFAULT TRUE,
  notification_checkin_reminder BOOLEAN DEFAULT TRUE,
  preferred_workout_time TIME,
  units_system TEXT DEFAULT 'imperial' CHECK (units_system IN ('metric', 'imperial')),
  video_quality TEXT DEFAULT 'auto' CHECK (video_quality IN ('auto', 'high', 'medium', 'low')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Subscription tracking (integrate with RevenueCat)
CREATE TABLE user_subscriptions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES user_profiles(id),
  revenue_cat_id TEXT,
  product_id TEXT, -- RevenueCat product identifier
  platform TEXT CHECK (platform IN ('ios', 'android')),
  status TEXT CHECK (status IN ('active', 'expired', 'cancelled', 'trial')),
  trial_end_date TIMESTAMP WITH TIME ZONE,
  subscription_end_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert sample categories
INSERT INTO exercise_categories (name, description, color_hex) VALUES
  ('Warm-up & Mobility', 'Gentle movements to prepare your body', '#FFB6C1'),
  ('Lower Body', 'Strengthen legs, glutes, and hips', '#98FB98'),
  ('Upper Body', 'Safe upper body strengthening', '#87CEEB'),
  ('Core & Pelvic Floor', 'Safe core work for pregnancy', '#DDA0DD'),
  ('Stretching & Cool Down', 'Gentle stretches and relaxation', '#F0E68C'),
  ('Birth Preparation', 'Exercises to prepare for labor', '#FFA07A'),
  ('Pain Relief', 'Targeted relief for common discomforts', '#FFE4E1'),
  ('Postpartum Recovery', 'Gentle return to movement', '#E6E6FA');

-- Enable RLS on all tables
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_workout_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_subscriptions ENABLE ROW LEVEL SECURITY;

-- Create policies for user data access
CREATE POLICY "Users can view their own profile" ON user_profiles FOR ALL TO authenticated USING (auth.uid() = id);
CREATE POLICY "Users can view their own workout sessions" ON user_workout_sessions FOR ALL TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can view their own check-ins" ON daily_checkins FOR ALL TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can view their own preferences" ON user_preferences FOR ALL TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can view their own subscriptions" ON user_subscriptions FOR ALL TO authenticated USING (auth.uid() = user_id);

-- Public access to content (exercises, workouts, articles)
ALTER TABLE exercise_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE workout_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE workout_exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE weekly_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE pain_relief_sequences ENABLE ROW LEVEL SECURITY;
ALTER TABLE pain_relief_exercises ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to read all content
CREATE POLICY "Allow authenticated users to read exercise categories" ON exercise_categories FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated users to read exercises" ON exercises FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated users to read workout templates" ON workout_templates FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated users to read workout exercises" ON workout_exercises FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated users to read weekly content" ON weekly_content FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated users to read articles" ON articles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated users to read pain relief sequences" ON pain_relief_sequences FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated users to read pain relief exercises" ON pain_relief_exercises FOR SELECT TO authenticated USING (true);

-- Functions for automatic timestamp updates
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply update triggers
CREATE TRIGGER update_user_profiles_updated_at BEFORE UPDATE ON user_profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_exercises_updated_at BEFORE UPDATE ON exercises FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_workout_templates_updated_at BEFORE UPDATE ON workout_templates FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_weekly_content_updated_at BEFORE UPDATE ON weekly_content FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_articles_updated_at BEFORE UPDATE ON articles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_user_preferences_updated_at BEFORE UPDATE ON user_preferences FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_user_subscriptions_updated_at BEFORE UPDATE ON user_subscriptions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();