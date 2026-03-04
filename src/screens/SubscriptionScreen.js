import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  ActivityIndicator,
  Platform,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { subscriptionService, SUBSCRIPTION_PLANS, formatPrice } from '../services/subscription';

// BloomPT Theme
import theme from '../theme';
const { colors, typography, spacing, borderRadius, shadows } = theme;

const { width } = Dimensions.get('window');

const SubscriptionScreen = ({ navigation }) => {
  const [packages, setPackages] = useState([]);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const [isPremium, setIsPremium] = useState(false);

  useEffect(() => {
    loadSubscriptionData();
  }, []);

  const loadSubscriptionData = async () => {
    try {
      setLoading(true);
      
      const premiumStatus = await subscriptionService.checkPremiumStatus();
      setIsPremium(premiumStatus);

      const availablePackages = await subscriptionService.getAvailablePackages();
      setPackages(availablePackages);
      
      if (availablePackages.length > 1) {
        setSelectedPackage(availablePackages[1]);
      } else if (availablePackages.length > 0) {
        setSelectedPackage(availablePackages[0]);
      }
    } catch (error) {
      console.error('Error loading subscription data:', error);
      Alert.alert('Error', 'Failed to load subscription options');
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async () => {
    if (!selectedPackage) {
      Alert.alert('Error', 'Please select a subscription plan');
      return;
    }

    try {
      setPurchasing(true);

      const purchaseResult = await subscriptionService.purchasePackage(selectedPackage);
      
      if (Platform.OS === 'web') {
        subscriptionService.saveDemoPurchase(selectedPackage.identifier);
      }

      setIsPremium(true);

      Alert.alert(
        'Welcome to Premium! 🎉',
        'You now have access to all premium features. Enjoy your pregnancy journey!',
        [
          {
            text: 'Get Started',
            onPress: () => navigation.goBack(),
          }
        ]
      );
    } catch (error) {
      Alert.alert('Purchase Failed', error.message);
    } finally {
      setPurchasing(false);
    }
  };

  const handleRestore = async () => {
    try {
      setLoading(true);
      const customerInfo = await subscriptionService.restorePurchases();
      
      if (customerInfo?.entitlements?.active?.premium) {
        setIsPremium(true);
        Alert.alert('Purchases Restored', 'Your premium subscription has been restored!');
      } else {
        Alert.alert('No Purchases Found', 'No active subscriptions were found to restore.');
      }
    } catch (error) {
      Alert.alert('Restore Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleManageSubscription = () => {
    if (Platform.OS === 'web') {
      Alert.alert(
        'Manage Subscription',
        'This is a demo. In the real app, this would redirect to your platform\'s subscription management.',
        [
          { text: 'Cancel Demo Subscription', style: 'destructive', onPress: cancelDemoSubscription },
          { text: 'Keep Subscription', style: 'cancel' }
        ]
      );
    } else {
      Alert.alert(
        'Manage Subscription',
        'To manage your subscription, please go to your device settings.',
        [
          { text: 'Open Settings', onPress: () => {} },
          { text: 'Cancel', style: 'cancel' }
        ]
      );
    }
  };

  const cancelDemoSubscription = async () => {
    await subscriptionService.cancelSubscription();
    setIsPremium(false);
    Alert.alert('Subscription Cancelled', 'Your demo subscription has been cancelled.');
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.bloomNavy} />
          <Text style={styles.loadingText}>Loading subscription options...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (isPremium) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="close" size={28} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Premium Subscription</Text>
          <View style={{ width: 28 }} />
        </View>

        <View style={styles.premiumContainer}>
          <View style={styles.premiumBadge}>
            <Ionicons name="star" size={60} color={colors.warning} />
          </View>
          <Text style={styles.premiumTitle}>You're Premium!</Text>
          <Text style={styles.premiumSubtitle}>
            Enjoy unlimited access to all features
          </Text>

          <View style={styles.premiumFeatures}>
            {SUBSCRIPTION_PLANS.yearly.features.map((feature, index) => (
              <View key={index} style={styles.featureItem}>
                <Ionicons name="checkmark-circle" size={24} color={colors.bloomMint} />
                <Text style={styles.featureText}>{feature}</Text>
              </View>
            ))}
          </View>

          <TouchableOpacity style={styles.manageButton} onPress={handleManageSubscription}>
            <Text style={styles.manageButtonText}>Manage Subscription</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={28} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Choose Your Plan</Text>
        <TouchableOpacity onPress={handleRestore}>
          <Text style={styles.restoreText}>Restore</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.contentContainer}>
        {/* Hero Section */}
        <View style={styles.hero}>
          <Text style={styles.heroTitle}>Unlock Your Full{'\n'}Pregnancy Journey</Text>
          <Text style={styles.heroSubtitle}>
            Get personalized workouts, expert guidance, and unlimited access to all features
          </Text>
        </View>

        {/* Plans */}
        <View style={styles.plansSection}>
          {packages.map((pkg, index) => {
            const isYearly = pkg.packageType === 'ANNUAL';
            const isSelected = selectedPackage?.identifier === pkg.identifier;
            
            return (
              <TouchableOpacity
                key={pkg.identifier}
                style={[
                  styles.planCard,
                  isSelected && styles.planCardSelected,
                  isYearly && styles.planCardRecommended,
                ]}
                onPress={() => setSelectedPackage(pkg)}
                activeOpacity={0.7}
              >
                {isYearly && (
                  <View style={styles.recommendedBadge}>
                    <Text style={styles.recommendedText}>BEST VALUE</Text>
                  </View>
                )}

                <View style={styles.planHeader}>
                  <Text style={[
                    styles.planTitle,
                    isSelected && styles.planTitleSelected
                  ]}>
                    {isYearly ? 'Yearly Premium' : 'Monthly Premium'}
                  </Text>
                  
                  <View style={styles.priceContainer}>
                    <Text style={[
                      styles.price,
                      isSelected && styles.priceSelected
                    ]}>
                      {pkg.product.priceString || formatPrice(pkg.product.price)}
                    </Text>
                    {isYearly && (
                      <View style={styles.savingsContainer}>
                        <Text style={styles.originalPrice}>$119.88/year</Text>
                        <Text style={styles.savings}>Save $19.89</Text>
                      </View>
                    )}
                  </View>
                </View>

                <Text style={[
                  styles.planDescription,
                  isSelected && styles.planDescriptionSelected
                ]}>
                  {isYearly ? 'Best value - 2 months free!' : 'Full access to all workouts and content'}
                </Text>

                <View style={styles.checkContainer}>
                  <Ionicons 
                    name={isSelected ? "radio-button-on" : "radio-button-off"} 
                    size={24} 
                    color={isSelected ? colors.bloomNavy : colors.neutral[300]} 
                  />
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Features */}
        <View style={styles.featuresSection}>
          <Text style={styles.featuresTitle}>What's Included:</Text>
          
          {SUBSCRIPTION_PLANS.yearly.features.map((feature, index) => (
            <View key={index} style={styles.featureItem}>
              <Ionicons name="checkmark-circle" size={20} color={colors.bloomMint} />
              <Text style={styles.featureText}>{feature}</Text>
            </View>
          ))}
        </View>

        {/* Demo Notice for Web */}
        {Platform.OS === 'web' && (
          <View style={styles.demoNotice}>
            <Ionicons name="information-circle" size={20} color={colors.info} />
            <Text style={styles.demoText}>
              This is a demo. No real payment will be processed.
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Purchase Button */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={[styles.purchaseButton, purchasing && styles.purchaseButtonDisabled]}
          onPress={handlePurchase}
          disabled={purchasing || !selectedPackage}
        >
          {purchasing ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <>
              <Text style={styles.purchaseButtonText}>
                {Platform.OS === 'web' ? 'Try Premium (Demo)' : 'Start Your Premium Journey'}
              </Text>
              <Ionicons name="arrow-forward" size={24} color={colors.white} />
            </>
          )}
        </TouchableOpacity>

        <Text style={styles.termsText}>
          By subscribing, you agree to our Terms of Service and Privacy Policy.
          {'\n'}Cancel anytime from your device settings.
        </Text>
      </View>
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
  restoreText: {
    fontSize: typography.sizes.base,
    color: colors.bloomNavy,
    fontWeight: '500',
    fontFamily: typography.body,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: spacing[4],
    fontSize: typography.sizes.base,
    color: colors.textSecondary,
    fontFamily: typography.body,
  },
  premiumContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing[6],
  },
  premiumBadge: {
    backgroundColor: colors.neutral[50],
    borderRadius: 50,
    padding: spacing[5],
    marginBottom: spacing[6],
  },
  premiumTitle: {
    fontSize: typography.sizes['3xl'],
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing[2],
    fontFamily: typography.display,
  },
  premiumSubtitle: {
    fontSize: typography.sizes.base,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing[8],
    fontFamily: typography.body,
  },
  premiumFeatures: {
    width: '100%',
    marginBottom: spacing[8],
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: spacing[4],
  },
  hero: {
    alignItems: 'center',
    marginBottom: spacing[8],
  },
  heroTitle: {
    fontSize: typography.sizes['3xl'],
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing[3],
    fontFamily: typography.display,
  },
  heroSubtitle: {
    fontSize: typography.sizes.base,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    fontFamily: typography.body,
  },
  plansSection: {
    marginBottom: spacing[8],
  },
  planCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing[5],
    marginBottom: spacing[3],
    borderWidth: 2,
    borderColor: colors.neutral[200],
    position: 'relative',
    ...shadows.sm,
  },
  planCardSelected: {
    borderColor: colors.bloomNavy,
    ...shadows.md,
  },
  planCardRecommended: {
    borderColor: colors.warning,
  },
  recommendedBadge: {
    position: 'absolute',
    top: -8,
    left: spacing[5],
    backgroundColor: colors.warning,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
    borderRadius: borderRadius.md,
  },
  recommendedText: {
    fontSize: typography.sizes.xs,
    fontWeight: '700',
    color: colors.textPrimary,
    fontFamily: typography.body,
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing[2],
  },
  planTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.textPrimary,
    fontFamily: typography.body,
  },
  planTitleSelected: {
    color: colors.bloomNavy,
  },
  priceContainer: {
    alignItems: 'flex-end',
  },
  price: {
    fontSize: typography.sizes['2xl'],
    fontWeight: '700',
    color: colors.textPrimary,
    fontFamily: typography.display,
  },
  priceSelected: {
    color: colors.bloomNavy,
  },
  savingsContainer: {
    alignItems: 'flex-end',
    marginTop: spacing[1],
  },
  originalPrice: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
    textDecorationLine: 'line-through',
    fontFamily: typography.body,
  },
  savings: {
    fontSize: typography.sizes.xs,
    color: colors.bloomMint,
    fontWeight: '600',
    fontFamily: typography.body,
  },
  planDescription: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginBottom: spacing[4],
    fontFamily: typography.body,
  },
  planDescriptionSelected: {
    color: colors.bloomNavy,
  },
  checkContainer: {
    position: 'absolute',
    top: spacing[5],
    right: spacing[5],
  },
  featuresSection: {
    marginBottom: spacing[6],
  },
  featuresTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing[4],
    fontFamily: typography.body,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing[3],
  },
  featureText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginLeft: spacing[3],
    flex: 1,
    fontFamily: typography.body,
  },
  demoNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.lavender[50],
    padding: spacing[3],
    borderRadius: borderRadius.lg,
    marginBottom: spacing[4],
  },
  demoText: {
    fontSize: typography.sizes.sm,
    color: colors.info,
    marginLeft: spacing[2],
    fontFamily: typography.body,
  },
  bottomBar: {
    padding: spacing[4],
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.neutral[200],
  },
  purchaseButton: {
    backgroundColor: colors.bloomNavy,
    borderRadius: borderRadius.full,
    padding: spacing[4],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing[3],
    ...shadows.md,
  },
  purchaseButtonDisabled: {
    backgroundColor: colors.neutral[300],
  },
  purchaseButtonText: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.white,
    marginRight: spacing[2],
    fontFamily: typography.body,
  },
  termsText: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 16,
    fontFamily: typography.body,
  },
  manageButton: {
    backgroundColor: colors.bloomNavy,
    borderRadius: borderRadius.full,
    padding: spacing[4],
    alignItems: 'center',
    ...shadows.md,
  },
  manageButtonText: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.white,
    fontFamily: typography.body,
  },
});

export default SubscriptionScreen;
