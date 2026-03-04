import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  TextInput,
  Switch,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { Ionicons } from '@expo/vector-icons';
import { dbHelpers } from '../../lib/supabase';
import { muxVideoClient, videoHelpers } from '../lib/mux';

const AdminPanelScreen = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState('exercises');
  const [uploading, setUploading] = useState(false);
  const [exercises, setExercises] = useState([]);
  const [weeklyContent, setWeeklyContent] = useState([]);
  
  // Form state for new exercise
  const [exerciseForm, setExerciseForm] = useState({
    title: '',
    description: '',
    instructions: '',
    safety_notes: '',
    difficulty: 'easy',
    duration_seconds: 60,
    category: 'Warm-up & Mobility',
    equipment: [],
    contraindications: [],
    trimesters: [1, 2, 3],
  });

  // Form state for weekly content
  const [weeklyForm, setWeeklyForm] = useState({
    week_number: 1,
    title: '',
    body_changes: '',
    common_symptoms: [],
    red_flags: [],
    movement_tip: '',
    estimated_read_time: 3,
  });

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    if (activeTab === 'exercises') {
      // Load exercises from Supabase
      try {
        const { data, error } = await dbHelpers.getExercisesByCategory();
        if (error) throw error;
        setExercises(data || []);
      } catch (error) {
        console.error('Error loading exercises:', error);
      }
    } else if (activeTab === 'weekly') {
      // Load weekly content
      try {
        const { data, error } = await supabase
          .from('weekly_content')
          .select('*')
          .order('week_number');
        if (error) throw error;
        setWeeklyContent(data || []);
      } catch (error) {
        console.error('Error loading weekly content:', error);
      }
    }
  };

  const handleVideoUpload = async () => {
    try {
      setUploading(true);

      // Pick video file
      const result = await DocumentPicker.getDocumentAsync({
        type: 'video/*',
        copyToCacheDirectory: true,
      });

      if (result.canceled) {
        setUploading(false);
        return;
      }

      const file = result.assets[0];
      console.log('Selected video:', file.name, file.size);

      // Upload to Mux (this would be handled by your backend in production)
      Alert.alert(
        'Video Upload',
        `Selected: ${file.name} (${Math.round(file.size / 1024 / 1024)}MB)\n\nIn production, this would upload to Mux and update the exercise with the video URL.`,
        [{ text: 'OK' }]
      );

      // Simulate upload process
      setTimeout(() => {
        setUploading(false);
        Alert.alert('Success', 'Video uploaded successfully! (Simulated)');
      }, 2000);

    } catch (error) {
      setUploading(false);
      Alert.alert('Error', 'Failed to upload video: ' + error.message);
    }
  };

  const handleSaveExercise = async () => {
    try {
      if (!exerciseForm.title.trim()) {
        Alert.alert('Error', 'Exercise title is required');
        return;
      }

      setUploading(true);

      // Save to Supabase
      const { data, error } = await supabase
        .from('exercises')
        .insert([{
          ...exerciseForm,
          equipment: exerciseForm.equipment.filter(e => e.trim()),
          contraindications: exerciseForm.contraindications.filter(c => c.trim()),
        }])
        .select();

      if (error) throw error;

      Alert.alert('Success', 'Exercise saved successfully!');
      
      // Reset form
      setExerciseForm({
        title: '',
        description: '',
        instructions: '',
        safety_notes: '',
        difficulty: 'easy',
        duration_seconds: 60,
        category: 'Warm-up & Mobility',
        equipment: [],
        contraindications: [],
        trimesters: [1, 2, 3],
      });

      // Reload exercises
      loadData();

    } catch (error) {
      Alert.alert('Error', 'Failed to save exercise: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSaveWeeklyContent = async () => {
    try {
      if (!weeklyForm.title.trim()) {
        Alert.alert('Error', 'Weekly content title is required');
        return;
      }

      setUploading(true);

      // Save to Supabase
      const { data, error } = await supabase
        .from('weekly_content')
        .upsert([{
          ...weeklyForm,
          common_symptoms: weeklyForm.common_symptoms.filter(s => s.trim()),
          red_flags: weeklyForm.red_flags.filter(f => f.trim()),
        }])
        .select();

      if (error) throw error;

      Alert.alert('Success', 'Weekly content saved successfully!');
      
      // Reset form
      setWeeklyForm({
        week_number: weeklyForm.week_number + 1,
        title: '',
        body_changes: '',
        common_symptoms: [],
        red_flags: [],
        movement_tip: '',
        estimated_read_time: 3,
      });

      // Reload content
      loadData();

    } catch (error) {
      Alert.alert('Error', 'Failed to save weekly content: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const renderTabBar = () => (
    <View style={styles.tabBar}>
      {[
        { key: 'exercises', label: 'Exercises', icon: 'fitness' },
        { key: 'weekly', label: 'Weekly Content', icon: 'calendar' },
        { key: 'analytics', label: 'Analytics', icon: 'bar-chart' },
      ].map((tab) => (
        <TouchableOpacity
          key={tab.key}
          style={[
            styles.tabButton,
            activeTab === tab.key && styles.tabButtonActive,
          ]}
          onPress={() => setActiveTab(tab.key)}
        >
          <Ionicons
            name={tab.icon}
            size={20}
            color={activeTab === tab.key ? '#fff' : '#666'}
          />
          <Text
            style={[
              styles.tabLabel,
              activeTab === tab.key && styles.tabLabelActive,
            ]}
          >
            {tab.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderExerciseForm = () => (
    <ScrollView style={styles.formContainer}>
      <Text style={styles.sectionTitle}>Add New Exercise</Text>

      {/* Title */}
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Title *</Text>
        <TextInput
          style={styles.textInput}
          value={exerciseForm.title}
          onChangeText={(text) => setExerciseForm({ ...exerciseForm, title: text })}
          placeholder="e.g. Neck Rolls"
        />
      </View>

      {/* Description */}
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Description</Text>
        <TextInput
          style={[styles.textInput, styles.multilineInput]}
          value={exerciseForm.description}
          onChangeText={(text) => setExerciseForm({ ...exerciseForm, description: text })}
          placeholder="Brief description of the exercise"
          multiline
          numberOfLines={3}
        />
      </View>

      {/* Instructions */}
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Step-by-step Instructions</Text>
        <TextInput
          style={[styles.textInput, styles.multilineInput]}
          value={exerciseForm.instructions}
          onChangeText={(text) => setExerciseForm({ ...exerciseForm, instructions: text })}
          placeholder="1. Start in this position...\n2. Move slowly to...\n3. Return to start..."
          multiline
          numberOfLines={5}
        />
      </View>

      {/* Safety Notes */}
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Safety Notes</Text>
        <TextInput
          style={[styles.textInput, styles.multilineInput]}
          value={exerciseForm.safety_notes}
          onChangeText={(text) => setExerciseForm({ ...exerciseForm, safety_notes: text })}
          placeholder="Important safety considerations..."
          multiline
          numberOfLines={3}
        />
      </View>

      {/* Duration */}
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Duration (seconds)</Text>
        <TextInput
          style={styles.textInput}
          value={exerciseForm.duration_seconds.toString()}
          onChangeText={(text) => setExerciseForm({ ...exerciseForm, duration_seconds: parseInt(text) || 60 })}
          placeholder="60"
          keyboardType="numeric"
        />
      </View>

      {/* Video Upload */}
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Exercise Video</Text>
        <TouchableOpacity
          style={[
            styles.uploadButton,
            uploading && styles.uploadButtonDisabled,
          ]}
          onPress={handleVideoUpload}
          disabled={uploading}
        >
          <Ionicons
            name={uploading ? 'cloud-upload' : 'videocam'}
            size={24}
            color={uploading ? '#999' : '#FFB6C1'}
          />
          <Text style={styles.uploadButtonText}>
            {uploading ? 'Uploading...' : 'Upload Video'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Save Button */}
      <TouchableOpacity
        style={[
          styles.saveButton,
          uploading && styles.saveButtonDisabled,
        ]}
        onPress={handleSaveExercise}
        disabled={uploading}
      >
        <Text style={styles.saveButtonText}>
          {uploading ? 'Saving...' : 'Save Exercise'}
        </Text>
      </TouchableOpacity>

      {/* Exercise List */}
      <Text style={[styles.sectionTitle, { marginTop: 40 }]}>
        Existing Exercises ({exercises.length})
      </Text>
      {exercises.map((exercise, index) => (
        <View key={exercise.id || index} style={styles.exerciseItem}>
          <Text style={styles.exerciseItemTitle}>{exercise.title}</Text>
          <Text style={styles.exerciseItemMeta}>
            {exercise.category} • {exercise.difficulty} • {exercise.duration_seconds}s
          </Text>
        </View>
      ))}
    </ScrollView>
  );

  const renderWeeklyContentForm = () => (
    <ScrollView style={styles.formContainer}>
      <Text style={styles.sectionTitle}>Weekly Educational Content</Text>

      {/* Week Number */}
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Week Number *</Text>
        <TextInput
          style={styles.textInput}
          value={weeklyForm.week_number.toString()}
          onChangeText={(text) => setWeeklyForm({ ...weeklyForm, week_number: parseInt(text) || 1 })}
          placeholder="1-40"
          keyboardType="numeric"
        />
      </View>

      {/* Title */}
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Title *</Text>
        <TextInput
          style={styles.textInput}
          value={weeklyForm.title}
          onChangeText={(text) => setWeeklyForm({ ...weeklyForm, title: text })}
          placeholder="Week 1: Your Body Begins to Change"
        />
      </View>

      {/* Body Changes */}
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Body Changes This Week</Text>
        <TextInput
          style={[styles.textInput, styles.multilineInput]}
          value={weeklyForm.body_changes}
          onChangeText={(text) => setWeeklyForm({ ...weeklyForm, body_changes: text })}
          placeholder="Describe what's happening to the body this week..."
          multiline
          numberOfLines={4}
        />
      </View>

      {/* Movement Tip */}
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Movement Tip of the Week</Text>
        <TextInput
          style={[styles.textInput, styles.multilineInput]}
          value={weeklyForm.movement_tip}
          onChangeText={(text) => setWeeklyForm({ ...weeklyForm, movement_tip: text })}
          placeholder="Focus on gentle stretches this week..."
          multiline
          numberOfLines={3}
        />
      </View>

      {/* Save Button */}
      <TouchableOpacity
        style={[
          styles.saveButton,
          uploading && styles.saveButtonDisabled,
        ]}
        onPress={handleSaveWeeklyContent}
        disabled={uploading}
      >
        <Text style={styles.saveButtonText}>
          {uploading ? 'Saving...' : 'Save Weekly Content'}
        </Text>
      </TouchableOpacity>

      {/* Weekly Content List */}
      <Text style={[styles.sectionTitle, { marginTop: 40 }]}>
        Existing Content ({weeklyContent.length} weeks)
      </Text>
      {weeklyContent.map((content, index) => (
        <View key={content.id || index} style={styles.exerciseItem}>
          <Text style={styles.exerciseItemTitle}>
            Week {content.week_number}: {content.title}
          </Text>
          <Text style={styles.exerciseItemMeta}>
            {content.estimated_read_time} min read
          </Text>
        </View>
      ))}
    </ScrollView>
  );

  const renderAnalytics = () => (
    <ScrollView style={styles.formContainer}>
      <Text style={styles.sectionTitle}>Analytics Dashboard</Text>
      
      <View style={styles.analyticsCard}>
        <Text style={styles.analyticsTitle}>Content Overview</Text>
        <Text style={styles.analyticsValue}>{exercises.length} Exercises</Text>
        <Text style={styles.analyticsValue}>{weeklyContent.length} Weekly Content</Text>
      </View>

      <View style={styles.analyticsCard}>
        <Text style={styles.analyticsTitle}>Video Status</Text>
        <Text style={styles.analyticsValue}>
          {exercises.filter(e => e.video_url).length} With Videos
        </Text>
        <Text style={styles.analyticsValue}>
          {exercises.filter(e => !e.video_url).length} Need Videos
        </Text>
      </View>

      <Text style={styles.analyticsNote}>
        Connect to Mux Data for detailed video analytics
      </Text>
    </ScrollView>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Admin Panel</Text>
        <View style={styles.placeholder} />
      </View>

      {renderTabBar()}

      {activeTab === 'exercises' && renderExerciseForm()}
      {activeTab === 'weekly' && renderWeeklyContentForm()}
      {activeTab === 'analytics' && renderAnalytics()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  placeholder: {
    width: 24,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 12,
  },
  tabButtonActive: {
    backgroundColor: '#FFB6C1',
  },
  tabLabel: {
    marginLeft: 8,
    fontSize: 14,
    color: '#666',
  },
  tabLabelActive: {
    color: '#fff',
    fontWeight: '600',
  },
  formContainer: {
    flex: 1,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
  },
  multilineInput: {
    height: 100,
    textAlignVertical: 'top',
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#FFB6C1',
    borderStyle: 'dashed',
    borderRadius: 8,
    paddingVertical: 20,
    paddingHorizontal: 16,
  },
  uploadButtonDisabled: {
    borderColor: '#ccc',
    backgroundColor: '#f9f9f9',
  },
  uploadButtonText: {
    marginLeft: 12,
    fontSize: 16,
    color: '#FFB6C1',
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#98FB98',
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 20,
  },
  saveButtonDisabled: {
    backgroundColor: '#ccc',
  },
  saveButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  exerciseItem: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  exerciseItemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  exerciseItemMeta: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  analyticsCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  analyticsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  analyticsValue: {
    fontSize: 16,
    color: '#666',
    marginBottom: 4,
  },
  analyticsNote: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginTop: 20,
    fontStyle: 'italic',
  },
});

export default AdminPanelScreen;