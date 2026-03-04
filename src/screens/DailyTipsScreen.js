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

const DAILY_TIPS = [
  {
    id: 'tip-1',
    category: 'Nutrition',
    title: 'Stay Hydrated',
    content: 'Drink at least 8-10 glasses of water daily. Proper hydration helps prevent headaches, reduces swelling, and supports amniotic fluid levels.',
    icon: '💧',
    color: colors.bloomLavender,
    time: 'Morning',
  },
  {
    id: 'tip-2',
    category: 'Movement',
    title: 'Take Walking Breaks',
    content: 'Every hour, take a 5-minute walk. This improves circulation, reduces swelling, and boosts energy levels throughout the day.',
    icon: '🚶‍♀️',
    color: colors.bloomMint,
    time: 'All Day',
  },
  {
    id: 'tip-3',
    category: 'Sleep',
    title: 'Sleep on Your Left Side',
    content: 'Left-side sleeping improves blood flow to the placenta and fetus. Use pillows between your knees for comfort.',
    icon: '😴',
    color: colors.bloomLavender,
    time: 'Night',
  },
  {
    id: 'tip-4',
    category: 'Nutrition',
    title: 'Eat Small, Frequent Meals',
    content: 'Instead of 3 large meals, eat 5-6 smaller meals. This helps with heartburn and keeps energy levels stable.',
    icon: '🥗',
    color: colors.warning,
    time: 'All Day',
  },
  {
    id: 'tip-5',
    category: 'Wellness',
    title: 'Practice Deep Breathing',
    content: 'Take 5 deep breaths when feeling stressed. Deep breathing reduces anxiety and helps you connect with your baby.',
    icon: '🧘‍♀️',
    color: colors.bloomMint,
    time: 'Anytime',
  },
  {
    id: 'tip-6',
    category: 'Movement',
    title: 'Pelvic Floor Exercises',
    content: 'Do Kegel exercises daily - 10 reps, 3 times a day. This strengthens muscles that support your baby and helps with recovery.',
    icon: '💪',
    color: colors.bloomPink,
    time: 'Anytime',
  },
  {
    id: 'tip-7',
    category: 'Comfort',
    title: 'Elevate Your Feet',
    content: 'When resting, elevate your feet above heart level for 15-20 minutes to reduce swelling and improve circulation.',
    icon: '🦶',
    color: colors.neutral[500],
    time: 'Evening',
  },
  {
    id: 'tip-8',
    category: 'Nutrition',
    title: 'Iron-Rich Foods',
    content: 'Include iron-rich foods like spinach, lentils, and fortified cereals. Iron supports your increased blood volume during pregnancy.',
    icon: '🥬',
    color: colors.bloomMint,
    time: 'Meals',
  },
  {
    id: 'tip-9',
    category: 'Wellness',
    title: 'Track Baby Movements',
    content: 'Set aside time daily to notice your baby\'s movements. This helps you bond and monitor your baby\'s well-being.',
    icon: '👶',
    color: colors.bloomPink,
    time: 'Evening',
  },
  {
    id: 'tip-10',
    category: 'Comfort',
    title: 'Wear Comfortable Shoes',
    content: 'Choose supportive, low-heeled shoes. Your center of gravity has shifted, and comfortable footwear prevents back pain.',
    icon: '👟',
    color: colors.neutral[500],
    time: 'Daytime',
  },
];

const DailyTipsScreen = ({ navigation }) => {
  const [currentWeek, setCurrentWeek] = useState(20);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [bookmarkedTips, setBookmarkedTips] = useState([]);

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
    }
  };

  const categories = ['all', 'Nutrition', 'Movement', 'Sleep', 'Wellness', 'Comfort'];

  const filteredTips = selectedCategory === 'all' 
    ? DAILY_TIPS 
    : DAILY_TIPS.filter(tip => tip.category === selectedCategory);

  const toggleBookmark = (tipId) => {
    setBookmarkedTips(prev => 
      prev.includes(tipId) 
        ? prev.filter(id => id !== tipId)
        : [...prev, tipId]
    );
  };

  const todayTip = DAILY_TIPS[new Date().getDate() % DAILY_TIPS.length];

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Daily Tips</Text>
        <Text style={styles.headerSubtitle}>Your pregnancy wellness guide</Text>
      </View>

      {/* Featured Tip of the Day */}
      <View style={[styles.featuredCard, { backgroundColor: todayTip.color + '15' }]}>
        <View style={styles.featuredHeader}>
          <Text style={styles.featuredLabel}>💡 Tip of the Day</Text>
          <Text style={styles.featuredCategory}>{todayTip.category}</Text>
        </View>
        <Text style={styles.featuredTitle}>{todayTip.title}</Text>
        <Text style={styles.featuredContent}>{todayTip.content}</Text>
        <View style={styles.featuredTime}>
          <Ionicons name="time-outline" size={14} color={todayTip.color} />
          <Text style={[styles.featuredTimeText, { color: todayTip.color }]}>
            {todayTip.time}
          </Text>
        </View>
      </View>

      {/* Category Filter */}
      <View style={styles.filterContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {categories.map((category) => (
            <TouchableOpacity
              key={category}
              style={[
                styles.filterButton,
                selectedCategory === category && styles.filterButtonActive,
              ]}
              onPress={() => setSelectedCategory(category)}
            >
              <Text
                style={[
                  styles.filterText,
                  selectedCategory === category && styles.filterTextActive,
                ]}
              >
                {category === 'all' ? 'All Tips' : category}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Tips List */}
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.contentContainer}>
        <Text style={styles.sectionTitle}>
          {filteredTips.length} tip{filteredTips.length !== 1 ? 's' : ''} for you
        </Text>

        <View style={styles.tipsList}>
          {filteredTips.map((tip) => (
            <View
              key={tip.id}
              style={[styles.tipCard, bookmarkedTips.includes(tip.id) && styles.tipCardBookmarked]}
            >
              <View style={styles.tipHeader}>
                <View style={[styles.tipIconContainer, { backgroundColor: tip.color + '20' }]}>
                  <Text style={styles.tipIcon}>{tip.icon}</Text>
                </View>
                <View style={styles.tipHeaderText}>
                  <Text style={styles.tipCategory}>{tip.category}</Text>
                  <Text style={styles.tipTitle}>{tip.title}</Text>
                </View>
                <TouchableOpacity
                  style={styles.bookmarkButton}
                  onPress={() => toggleBookmark(tip.id)}
                >
                  <Ionicons
                    name={bookmarkedTips.includes(tip.id) ? 'bookmark' : 'bookmark-outline'}
                    size={24}
                    color={bookmarkedTips.includes(tip.id) ? colors.bloomNavy : colors.neutral[300]}
                  />
                </TouchableOpacity>
              </View>

              <Text style={styles.tipContent}>{tip.content}</Text>

              <View style={styles.tipFooter}>
                <View style={styles.tipTime}>
                  <Ionicons name="time-outline" size={14} color={tip.color} />
                  <Text style={[styles.tipTimeText, { color: tip.color }]}>
                    {tip.time}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>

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
  header: {
    backgroundColor: colors.surface,
    padding: spacing[5],
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral[200],
  },
  headerTitle: {
    fontSize: typography.sizes['2xl'],
    fontWeight: '700',
    color: colors.textPrimary,
    fontFamily: typography.display,
  },
  headerSubtitle: {
    fontSize: typography.sizes.base,
    color: colors.textSecondary,
    marginTop: spacing[1],
    fontFamily: typography.body,
  },
  featuredCard: {
    margin: spacing[4],
    marginBottom: 0,
    padding: spacing[5],
    borderRadius: borderRadius.lg,
    borderWidth: 2,
    borderColor: colors.neutral[200],
  },
  featuredHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing[3],
  },
  featuredLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.textSecondary,
    fontFamily: typography.body,
  },
  featuredCategory: {
    fontSize: typography.sizes.xs,
    fontWeight: '600',
    color: colors.bloomNavy,
    textTransform: 'uppercase',
    fontFamily: typography.body,
  },
  featuredTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing[2],
    fontFamily: typography.display,
  },
  featuredContent: {
    fontSize: typography.sizes.base,
    lineHeight: 22,
    color: colors.textSecondary,
    marginBottom: spacing[3],
    fontFamily: typography.body,
  },
  featuredTime: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featuredTimeText: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    marginLeft: spacing[1],
    fontFamily: typography.body,
  },
  filterContainer: {
    backgroundColor: colors.surface,
    paddingVertical: spacing[3],
    marginTop: spacing[4],
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral[200],
  },
  filterButton: {
    paddingHorizontal: spacing[5],
    paddingVertical: spacing[3],
    marginHorizontal: spacing[2],
    backgroundColor: colors.neutral[100],
    borderRadius: borderRadius.full,
  },
  filterButtonActive: {
    backgroundColor: colors.bloomNavy,
  },
  filterText: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.textSecondary,
    fontFamily: typography.body,
  },
  filterTextActive: {
    color: colors.white,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: spacing[4],
  },
  sectionTitle: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: spacing[4],
    fontFamily: typography.body,
  },
  tipsList: {
    gap: spacing[3],
  },
  tipCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    ...shadows.sm,
  },
  tipCardBookmarked: {
    borderWidth: 2,
    borderColor: colors.bloomNavy,
  },
  tipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing[3],
  },
  tipIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing[3],
  },
  tipIcon: {
    fontSize: 24,
  },
  tipHeaderText: {
    flex: 1,
  },
  tipCategory: {
    fontSize: typography.sizes.xs,
    fontWeight: '600',
    color: colors.bloomNavy,
    textTransform: 'uppercase',
    marginBottom: spacing[1],
    fontFamily: typography.body,
  },
  tipTitle: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.textPrimary,
    fontFamily: typography.body,
  },
  bookmarkButton: {
    padding: spacing[1],
  },
  tipContent: {
    fontSize: typography.sizes.sm,
    lineHeight: 20,
    color: colors.textSecondary,
    marginBottom: spacing[3],
    fontFamily: typography.body,
  },
  tipFooter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tipTime: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tipTimeText: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    marginLeft: spacing[1],
    fontFamily: typography.body,
  },
  bottomSpacer: {
    height: spacing[5],
  },
});

export default DailyTipsScreen;
