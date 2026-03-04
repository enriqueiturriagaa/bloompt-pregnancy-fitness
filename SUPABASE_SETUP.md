# Supabase Setup Guide

This guide explains how to complete the Supabase backend setup for The PT Pregnancy Companion app.

## Prerequisites

- A Supabase account (free tier works)
- Node.js and npm installed

## Step 1: Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com) and sign in
2. Click "New Project"
3. Enter project details:
   - **Name:** Pregnancy Fitness App (or your preferred name)
   - **Database Password:** Generate a strong password and save it
   - **Region:** Choose the closest region to your users
4. Click "Create new project" and wait for it to be provisioned (~2 minutes)

## Step 2: Get Your Credentials

1. In your Supabase dashboard, go to **Settings** → **API**
2. Copy the following values:
   - **Project URL** (looks like `https://xxxxx.supabase.co`)
   - **anon public** key (starts with `eyJ...`)

3. Update `.env.local` with your credentials:
   ```
   EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
   ```

## Step 3: Set Up the Database Schema

1. In Supabase dashboard, go to **SQL Editor**
2. Click "New Query"
3. Copy the entire contents of `supabase/schema.sql` from this project
4. Paste it into the SQL editor
5. Click "Run" to execute the schema

This will create:
- `user_profiles` table
- `user_workout_sessions` table (workout history)
- `daily_checkins` table
- Exercise and workout content tables
- Row Level Security (RLS) policies

## Step 4: Configure Authentication

1. Go to **Authentication** → **Providers**
2. Ensure **Email** is enabled
3. (Optional) Configure email templates in **Authentication** → **Email Templates**

## Step 5: Test the Setup

1. Start the app:
   ```bash
   npm start
   ```

2. Go through the onboarding flow
3. Check Supabase dashboard:
   - **Authentication** → **Users** should show your new user
   - **Table Editor** → **user_profiles** should show your profile

## Database Schema Overview

### User Tables
- **user_profiles** - Extended user information (week of pregnancy, fitness level, goals)
- **user_preferences** - App settings and notifications
- **user_subscriptions** - Premium subscription tracking

### Workout Tables
- **exercises** - Exercise library with videos and instructions
- **workout_templates** - Pre-built workout programs
- **workout_exercises** - Exercise sequences in workouts
- **user_workout_sessions** - Completed workout history

### Content Tables
- **weekly_content** - Week-by-week pregnancy information
- **articles** - Educational articles
- **pain_relief_sequences** - Targeted pain relief exercises

### Tracking Tables
- **daily_checkins** - Daily wellness check-ins

## Security Notes

- **Never commit `.env.local`** to git (it's already in `.gitignore`)
- The **anon key** is safe for client-side use - it has limited permissions via RLS
- **Never expose the service_role key** in client code
- All user data is protected by Row Level Security (RLS) policies

## Troubleshooting

### "Failed to save" error during onboarding
- Check that your Supabase URL and anon key are correct in `.env.local`
- Restart the Expo development server after updating `.env.local`
- Check the browser console for detailed error messages

### User created but no profile
- Ensure the SQL schema was executed successfully
- Check Supabase logs in **Logs** → **Postgres**

### Authentication issues
- Verify email authentication is enabled in Supabase
- Check if email confirmation is required (can be disabled in Auth settings for development)

## Next Steps

After setup is complete:
1. Populate the exercise library in Supabase
2. Add workout templates
3. Create weekly educational content
4. Set up video hosting (MUX or similar)
