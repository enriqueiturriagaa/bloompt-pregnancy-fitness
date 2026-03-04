/**
 * Workout Generation Service
 * Based on ACOG guidelines and prenatal exercise research
 * 
 * Generates personalized workouts based on:
 * - Pregnancy week (1-42)
 * - Energy level (1-5 scale)
 * - Pain areas (lower_back, hips, pelvic_girdle, round_ligament, cervix, shoulders, feet, legs)
 * - Available time (5, 15, 30 minutes)
 * - Fitness level (beginner, intermediate, advanced)
 */

// Exercise database with safety metadata
const EXERCISE_DATABASE = {
  // WARM-UP EXERCISES
  neck_rolls: {
    id: 'neck_rolls',
    title: 'Neck Rolls',
    category: 'warmup',
    duration: 60,
    difficulty: 'easy',
    contraindications: [],
    safeWeeks: [1, 42],
    painBenefits: ['shoulders', 'neck'],
    painAvoid: [],
    gifUrl: 'https://media.giphy.com/media/3oriO04qxVReM5rJEA/giphy.gif',
    instructions: [
      'Sit or stand with relaxed shoulders',
      'Slowly roll head in circular motion',
      'Complete 5 circles each direction',
      'Keep movements slow and controlled'
    ]
  },
  
  shoulder_rolls: {
    id: 'shoulder_rolls',
    title: 'Shoulder Rolls',
    category: 'warmup',
    duration: 60,
    difficulty: 'easy',
    contraindications: [],
    safeWeeks: [1, 42],
    painBenefits: ['shoulders', 'neck', 'upper_back'],
    painAvoid: [],
    gifUrl: 'https://media.giphy.com/media/UqZ4imFIoljlr5O2sM/giphy.gif',
    instructions: [
      'Stand tall with arms at sides',
      'Roll shoulders forward 10 times',
      'Roll shoulders backward 10 times',
      'Breathe deeply throughout'
    ]
  },

  cat_cow: {
    id: 'cat_cow',
    title: 'Cat-Cow Stretch',
    category: 'mobility',
    duration: 90,
    difficulty: 'easy',
    contraindications: ['cervix_issues'],
    safeWeeks: [1, 42],
    painBenefits: ['lower_back', 'hips'],
    painAvoid: [],
    gifUrl: 'https://media.giphy.com/media/3oriO04qxVReM5rJEA/giphy.gif',
    instructions: [
      'Start on hands and knees',
      'Arch back up like a cat (inhale)',
      'Drop belly down (exhale)',
      'Repeat 10 times slowly'
    ]
  },

  // STRENGTH EXERCISES
  bodyweight_squats: {
    id: 'bodyweight_squats',
    title: 'Bodyweight Squats',
    category: 'strength',
    duration: 120,
    difficulty: 'moderate',
    contraindications: ['pelvic_girdle_pain'],
    safeWeeks: [1, 36],
    painBenefits: ['legs'],
    painAvoid: ['pelvic_girdle', 'hips'],
    gifUrl: 'https://media.giphy.com/media/xT8qAZcty5f0BEm2lO/giphy.gif',
    instructions: [
      'Stand with feet shoulder-width apart',
      'Lower into seated position',
      'Keep knees behind toes',
      'Press through heels to stand',
      'Complete 12-15 reps'
    ]
  },

  wall_push_ups: {
    id: 'wall_push_ups',
    title: 'Wall Push-Ups',
    category: 'strength',
    duration: 90,
    difficulty: 'moderate',
    contraindications: [],
    safeWeeks: [1, 42],
    painBenefits: ['shoulders', 'upper_back'],
    painAvoid: [],
    gifUrl: 'https://media.giphy.com/media/xUOwGdA2o7E4TPqPIU/giphy.gif',
    instructions: [
      'Stand arm-length from wall',
      'Place hands on wall at shoulder height',
      'Lower chest toward wall',
      'Push back to start',
      'Complete 10-12 reps'
    ]
  },

  glute_bridges: {
    id: 'glute_bridges',
    title: 'Glute Bridges',
    category: 'strength',
    duration: 90,
    difficulty: 'easy',
    contraindications: [],
    safeWeeks: [1, 42],
    painBenefits: ['lower_back', 'hips'],
    painAvoid: [],
    gifUrl: 'https://media.giphy.com/media/3oriO04qxVReM5rJEA/giphy.gif',
    instructions: [
      'Lie on back with knees bent (modify to incline after 20 weeks)',
      'Feet flat on floor hip-width apart',
      'Lift hips toward ceiling',
      'Squeeze glutes at top',
      'Lower slowly and repeat 12 times'
    ]
  },

  standing_hip_flexor: {
    id: 'standing_hip_flexor',
    title: 'Standing Hip Flexor Stretch',
    category: 'stretching',
    duration: 60,
    difficulty: 'easy',
    contraindications: [],
    safeWeeks: [1, 42],
    painBenefits: ['hips', 'lower_back'],
    painAvoid: ['pelvic_girdle'],
    gifUrl: 'https://media.giphy.com/media/l0HlBO7eyXzSZkJri/giphy.gif',
    instructions: [
      'Stand with feet hip-width apart',
      'Step right foot back into lunge',
      'Lower back knee toward ground (modify: stay upright)',
      'Hold 30 seconds each side',
      'Keep torso upright'
    ]
  },

  pelvic_tilts: {
    id: 'pelvic_tilts',
    title: 'Pelvic Tilts',
    category: 'core',
    duration: 60,
    difficulty: 'easy',
    contraindications: [],
    safeWeeks: [1, 42],
    painBenefits: ['lower_back'],
    painAvoid: [],
    gifUrl: 'https://media.giphy.com/media/3oriO04qxVReM5rJEA/giphy.gif',
    instructions: [
      'Lie on back with knees bent (or standing against wall after 20 weeks)',
      'Flatten lower back into floor/wall',
      'Hold for 5 seconds',
      'Release and repeat 10 times',
      'Breathe steadily throughout'
    ]
  },

  // PAIN RELIEF SPECIFIC
  knee_to_chest_stretch: {
    id: 'knee_to_chest_stretch',
    title: 'Knee-to-Chest Stretch',
    category: 'stretching',
    duration: 60,
    difficulty: 'easy',
    contraindications: [],
    safeWeeks: [1, 20],
    painBenefits: ['lower_back'],
    painAvoid: [],
    gifUrl: 'https://media.giphy.com/media/3oriO04qxVReM5rJEA/giphy.gif',
    instructions: [
      'Lie on back with knees bent',
      'Bring one knee toward chest',
      'Hold 20-30 seconds',
      'Switch legs and repeat'
    ]
  },

  figure_four_stretch: {
    id: 'figure_four_stretch',
    title: 'Figure-Four Stretch',
    category: 'stretching',
    duration: 90,
    difficulty: 'easy',
    contraindications: [],
    safeWeeks: [1, 42],
    painBenefits: ['hips', 'lower_back'],
    painAvoid: ['pelvic_girdle'],
    gifUrl: 'https://media.giphy.com/media/3oriO04qxVReM5rJEA/giphy.gif',
    instructions: [
      'Sit on chair or floor',
      'Cross right ankle over left knee',
      'Gently lean forward',
      'Hold 30 seconds each side'
    ]
  },

  seated_spinal_twist: {
    id: 'seated_spinal_twist',
    title: 'Seated Spinal Twist',
    category: 'mobility',
    duration: 60,
    difficulty: 'easy',
    contraindications: [],
    safeWeeks: [1, 42],
    painBenefits: ['lower_back', 'hips'],
    painAvoid: [],
    gifUrl: 'https://media.giphy.com/media/3oriO04qxVReM5rJEA/giphy.gif',
    instructions: [
      'Sit tall in chair',
      'Twist torso to right gently',
      'Hold 15-20 seconds',
      'Repeat on left side'
    ]
  },

  calf_stretches: {
    id: 'calf_stretches',
    title: 'Calf Stretches',
    category: 'stretching',
    duration: 60,
    difficulty: 'easy',
    contraindications: [],
    safeWeeks: [1, 42],
    painBenefits: ['legs', 'feet'],
    painAvoid: [],
    gifUrl: 'https://media.giphy.com/media/3oriO04qxVReM5rJEA/giphy.gif',
    instructions: [
      'Stand facing wall',
      'Step one foot back',
      'Press heel into ground',
      'Hold 30 seconds each side'
    ]
  },

  foot_circles: {
    id: 'foot_circles',
    title: 'Foot Circles',
    category: 'mobility',
    duration: 60,
    difficulty: 'easy',
    contraindications: [],
    safeWeeks: [1, 42],
    painBenefits: ['feet', 'legs'],
    painAvoid: [],
    gifUrl: 'https://media.giphy.com/media/3oriO04qxVReM5rJEA/giphy.gif',
    instructions: [
      'Sit or lie down comfortably',
      'Rotate one foot in circles',
      '10 circles each direction',
      'Repeat with other foot'
    ]
  }
};

// Workout templates by duration
const WORKOUT_TEMPLATES = {
  5: {
    name: 'Quick Movement Break',
    structure: ['warmup', 'mobility', 'stretching'],
    totalDuration: 300 // 5 minutes
  },
  15: {
    name: 'Full Body Circuit',
    structure: ['warmup', 'strength', 'mobility', 'stretching'],
    totalDuration: 900 // 15 minutes
  },
  30: {
    name: 'Complete Workout',
    structure: ['warmup', 'strength', 'strength', 'mobility', 'stretching'],
    totalDuration: 1800 // 30 minutes
  }
};

// Energy level to RPE mapping
const ENERGY_TO_RPE = {
  1: { rpe: [9, 10], intensity: 'very_light', description: 'Gentle movement only' },
  2: { rpe: [10, 11], intensity: 'light', description: 'Easy pace' },
  3: { rpe: [11, 13], intensity: 'moderate', description: 'Comfortable challenge' },
  4: { rpe: [12, 14], intensity: 'moderate_plus', description: 'Energetic' },
  5: { rpe: [13, 15], intensity: 'vigorous', description: 'Strong effort' }
};

// Week-based modifications
const TRIMESTER_MODIFICATIONS = {
  first: { weeks: [1, 13], maxDuration: 45, avoidSupine: false },
  second: { weeks: [14, 27], maxDuration: 45, avoidSupine: true },
  third: { weeks: [28, 42], maxDuration: 30, avoidSupine: true }
};

/**
 * Main workout generation function
 */
export function generateWorkout({
  week,
  energyLevel,
  painAreas = [],
  availableTime = 15,
  fitnessLevel = 'beginner'
}) {
  // Validate inputs
  if (!week || week < 1 || week > 42) {
    throw new Error('Invalid pregnancy week (must be 1-42)');
  }

  if (!energyLevel || energyLevel < 1 || energyLevel > 5) {
    throw new Error('Invalid energy level (must be 1-5)');
  }

  // Determine trimester
  const trimester = getTrimester(week);
  
  // Get safe exercises for this week
  const safeExercises = filterSafeExercises(week, painAreas, fitnessLevel);
  
  // Build workout based on available time
  const template = WORKOUT_TEMPLATES[availableTime];
  
  // Select exercises based on template
  const selectedExercises = selectExercisesForTemplate(
    safeExercises,
    template,
    energyLevel,
    painAreas
  );
  
  // Add modifications and safety notes
  const workout = {
    id: `workout-${Date.now()}`,
    title: getWorkoutTitle(availableTime, energyLevel),
    duration: availableTime,
    trimester,
    week,
    energyLevel,
    exercises: selectedExercises,
    safetyNotes: getSafetyNotes(week, painAreas),
    modifications: getModifications(week, painAreas)
  };

  return workout;
}

/**
 * Get trimester from week
 */
function getTrimester(week) {
  if (week <= 13) return 'first';
  if (week <= 26) return 'second';
  return 'third';
}

/**
 * Filter exercises that are safe for current week and pain areas
 */
function filterSafeExercises(week, painAreas, fitnessLevel) {
  return Object.values(EXERCISE_DATABASE).filter(exercise => {
    // Check if exercise is safe for this week
    if (exercise.safeWeeks && !isWeekInRange(week, exercise.safeWeeks)) {
      return false;
    }
    
    // Check if exercise should be avoided due to pain
    if (exercise.painAvoid && exercise.painAvoid.some(pain => painAreas.includes(pain))) {
      return false;
    }
    
    // Check contraindications
    if (exercise.contraindications && exercise.contraindications.some(ci => 
      painAreas.includes(ci) || hasContraindication(ci)
    )) {
      return false;
    }
    
    return true;
  });
}

/**
 * Check if week is in range [start, end]
 */
function isWeekInRange(week, range) {
  return week >= range[0] && week <= range[1];
}

/**
 * Select exercises based on template structure
 */
function selectExercisesForTemplate(safeExercises, template, energyLevel, painAreas) {
  const selected = [];
  const usedCategories = new Set();
  
  for (const category of template.structure) {
    // Get exercises for this category
    const categoryExercises = safeExercises.filter(ex => 
      ex.category === category && !usedCategories.has(ex.id)
    );
    
    if (categoryExercises.length > 0) {
      // Prioritize exercises that help with pain areas
      const prioritized = prioritizeForPain(categoryExercises, painAreas);
      
      // Select based on energy level
      const selected_exercise = selectByEnergy(prioritized, energyLevel);
      
      if (selected_exercise) {
        selected.push(selected_exercise);
        usedCategories.add(selected_exercise.id);
      }
    }
  }
  
  return selected;
}

/**
 * Prioritize exercises that help with pain areas
 */
function prioritizeForPain(exercises, painAreas) {
  if (!painAreas || painAreas.length === 0) {
    return exercises;
  }
  
  return exercises.sort((a, b) => {
    const aPainBenefit = a.painBenefits ? 
      a.painBenefits.filter(p => painAreas.includes(p)).length : 0;
    const bPainBenefit = b.painBenefits ? 
      b.painBenefits.filter(p => painAreas.includes(p)).length : 0;
    
    return bPainBenefit - aPainBenefit;
  });
}

/**
 * Select exercise based on energy level
 */
function selectByEnergy(exercises, energyLevel) {
  if (exercises.length === 0) return null;
  
  // For low energy (1-2), prefer easier exercises
  if (energyLevel <= 2) {
    const easy = exercises.filter(ex => ex.difficulty === 'easy');
    if (easy.length > 0) return easy[0];
  }
  
  // For moderate energy (3), any difficulty is fine
  if (energyLevel === 3) {
    return exercises[0];
  }
  
  // For high energy (4-5), prefer moderate/challenging
  if (energyLevel >= 4) {
    const moderate = exercises.filter(ex => ex.difficulty === 'moderate');
    if (moderate.length > 0) return moderate[0];
  }
  
  return exercises[0];
}

/**
 * Get workout title based on duration and energy
 */
function getWorkoutTitle(duration, energyLevel) {
  const energyNames = {
    1: 'Gentle',
    2: 'Light',
    3: 'Balanced',
    4: 'Energizing',
    5: 'Power'
  };
  
  return `${energyNames[energyLevel]} ${duration}-Min Prenatal Workout`;
}

/**
 * Get safety notes for current week and conditions
 */
function getSafetyNotes(week, painAreas) {
  const notes = [
    'Listen to your body - stop if you feel dizzy or uncomfortable',
    'Stay hydrated throughout',
    'Breathe steadily - never hold your breath'
  ];
  
  // Week-specific notes
  if (week >= 20) {
    notes.push('Avoid lying flat on your back - use incline positions');
  }
  
  if (week >= 28) {
    notes.push('Keep movements slow and controlled');
    notes.push('Reduce intensity if needed');
  }
  
  // Pain-specific notes
  if (painAreas.includes('pelvic_girdle')) {
    notes.push('Keep movements small and controlled');
    notes.push('Avoid single-leg positions');
  }
  
  if (painAreas.includes('lower_back')) {
    notes.push('Focus on gentle movements');
    notes.push('Support your back when needed');
  }
  
  return notes;
}

/**
 * Get modifications for current week and conditions
 */
function getModifications(week, painAreas) {
  const mods = [];
  
  if (week >= 20) {
    mods.push('Use incline for all supine exercises');
  }
  
  if (week >= 28) {
    mods.push('Reduce range of motion');
    mods.push('Take longer rest periods');
  }
  
  if (painAreas.includes('pelvic_girdle')) {
    mods.push('Keep legs together when moving');
    mods.push('Use chair for support');
  }
  
  return mods;
}

/**
 * Check if user has a specific contraindication
 * (This would integrate with user's medical history in production)
 */
function hasContraindication(condition) {
  // In production, this would check user's medical profile
  return false;
}

/**
 * Get exercise by ID
 */
export function getExerciseById(exerciseId) {
  return EXERCISE_DATABASE[exerciseId] || null;
}

/**
 * Get all available exercises
 */
export function getAllExercises() {
  return Object.values(EXERCISE_DATABASE);
}

/**
 * Get exercises for specific pain area
 */
export function getExercisesForPain(painArea) {
  return Object.values(EXERCISE_DATABASE).filter(exercise => 
    exercise.painBenefits && exercise.painBenefits.includes(painArea)
  );
}

export default {
  generateWorkout,
  getExerciseById,
  getAllExercises,
  getExercisesForPain
};
