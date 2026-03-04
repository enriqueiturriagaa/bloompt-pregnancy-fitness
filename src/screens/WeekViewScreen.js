import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

// BloomPT Theme
import theme from '../theme';
const { colors, typography, spacing, borderRadius, shadows } = theme;

const { width } = Dimensions.get('window');

const WeekViewScreen = ({ navigation }) => {
  const [currentWeek, setCurrentWeek] = useState(20);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const storedUser = await AsyncStorage.getItem('user');
      if (storedUser) {
        const userData = JSON.parse(storedUser);
        setCurrentWeek(userData.current_week || 20);
      }
    } catch (error) {
      console.error('Error loading user:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTrimesterLabel = () => {
    if (!currentWeek) return '';
    if (currentWeek <= 13) return 'First Trimester';
    if (currentWeek <= 26) return 'Second Trimester';
    return 'Third Trimester';
  };

  const getTrimesterColor = () => {
    if (!currentWeek) return colors.bloomPink;
    if (currentWeek <= 13) return colors.bloomPink;
    if (currentWeek <= 26) return colors.bloomMint;
    return colors.bloomLavender;
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Ionicons name="heart" size={50} color={colors.bloomPink} />
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Week Hero Section */}
        <View style={styles.weekHero}>
          <View style={styles.weekBadge}>
            <Text style={styles.weekBadgeText}>Week {currentWeek}</Text>
          </View>
          <Text style={styles.trimesterLabel}>{getTrimesterLabel()}</Text>
        </View>

        {/* Body Changes Card */}
        <TouchableOpacity
          style={styles.card}
          onPress={() => {}}
          activeOpacity={0.8}
        >
          <View style={styles.cardHeader}>
            <View style={[styles.iconCircle, { backgroundColor: colors.pink[100] }]}>
              <Ionicons name="body" size={24} color={colors.bloomPink} />
            </View>
            <Text style={styles.cardTitle}>Body Changes This Week</Text>
          </View>
          <View style={styles.cardContent}>
            <Text style={styles.cardText}>
              Your baby is growing and your body is adapting. You may notice changes in your energy levels and physical comfort.
            </Text>
          </View>
          <Ionicons
            name="chevron-forward"
            size={20}
            color={colors.neutral[300]}
            style={styles.cardChevron}
          />
        </TouchableOpacity>

        {/* Common Symptoms Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={[styles.iconCircle, { backgroundColor: colors.mint[100] }]}>
              <Ionicons name="medical" size={24} color={colors.bloomMint} />
            </View>
            <Text style={styles.cardTitle}>Common Symptoms</Text>
          </View>
          <View style={styles.cardContent}>
            <View style={styles.symptomItem}>
              <Ionicons name="checkmark-circle" size={16} color={colors.bloomMint} />
              <Text style={styles.symptomText}>Increased energy</Text>
            </View>
            <View style={styles.symptomItem}>
              <Ionicons name="checkmark-circle" size={16} color={colors.bloomMint} />
              <Text style={styles.symptomText}>Growing belly</Text>
            </View>
            <View style={styles.symptomItem}>
              <Ionicons name="checkmark-circle" size={16} color={colors.bloomMint} />
              <Text style={styles.symptomText}>Better sleep</Text>
            </View>
          </View>
        </View>

        {/* Movement Tip Card */}
        <TouchableOpacity
          style={styles.card}
          onPress={() => navigation.navigate('PreWorkout')}
          activeOpacity={0.8}
        >
          <View style={styles.cardHeader}>
            <View style={[styles.iconCircle, { backgroundColor: colors.lavender[100] }]}>
              <Ionicons name="fitness" size={24} color={colors.bloomLavender} />
            </View>
            <Text style={styles.cardTitle}>Movement Tip</Text>
          </View>
          <View style={styles.cardContent}>
            <Text style={styles.cardText}>
              Stay active with gentle exercises tailored to your week of pregnancy.
            </Text>
          </View>
          <Ionicons
            name="chevron-forward"
            size={20}
            color={colors.neutral[300]}
            style={styles.cardChevron}
          />
        </TouchableOpacity>

        {/* Start Workout Button */}
        <TouchableOpacity
          style={styles.startButton}
          onPress={() => navigation.navigate('PreWorkout')}
        >
          <Ionicons name="play-circle" size={22} color={colors.white} />
          <Text style={styles.startButtonText}>Start Today's Workout</Text>
        </TouchableOpacity>

        {/* Spacer */}
        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing[5],
  },
  loadingText: {
    marginTop: spacing[4],
    fontSize: typography.sizes.base,
    color: colors.textSecondary,
    fontFamily: typography.body,
  },
  scrollView: {
    flex: 1,
  },
  weekHero: {
    alignItems: 'center',
    paddingVertical: spacing[8],
    paddingHorizontal: spacing[5],
    backgroundColor: colors.surface,
  },
  weekBadge: {
    backgroundColor: colors.bloomPink,
    paddingHorizontal: spacing[6],
    paddingVertical: spacing[3],
    borderRadius: borderRadius.full,
    marginBottom: spacing[3],
  },
  weekBadgeText: {
    fontSize: typography.sizes['2xl'],
    fontWeight: '700',
    color: colors.white,
    fontFamily: typography.display,
  },
  trimesterLabel: {
    fontSize: typography.sizes.base,
    color: colors.textSecondary,
    fontFamily: typography.body,
  },
  card: {
    backgroundColor: colors.surface,
    marginHorizontal: spacing[4],
    marginTop: spacing[4],
    borderRadius: borderRadius.xl,
    padding: spacing[5],
    ...shadows.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing[4],
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing[4],
  },
  cardTitle: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.textPrimary,
    flex: 1,
    fontFamily: typography.body,
  },
  cardContent: {
    marginBottom: spacing[2],
  },
  cardText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 22,
    fontFamily: typography.body,
  },
  cardChevron: {
    position: 'absolute',
    right: spacing[5],
    top: spacing[5],
  },
  symptomItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing[2],
  },
  symptomText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginLeft: spacing[3],
    fontFamily: typography.body,
  },
  startButton: {
    backgroundColor: colors.bloomPink,
    marginHorizontal: spacing[4],
    marginTop: spacing[6],
    paddingVertical: spacing[4],
    borderRadius: borderRadius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.md,
  },
  startButtonText: {
    fontSize: typography.sizes.base,
    fontWeight: '700',
    color: colors.white,
    marginLeft: spacing[2],
    fontFamily: typography.body,
  },
  bottomSpacer: {
    height: spacing[8],
  },
});

export default WeekViewScreen;
