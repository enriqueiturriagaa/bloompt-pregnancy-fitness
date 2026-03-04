import Purchases, { PurchasesOffering, PurchasesPackage } from 'react-native-purchases';
import { Platform } from 'react-native';

// RevenueCat API keys (these would be real in production)
const REVENUECAT_API_KEY = Platform.select({
  ios: 'appl_your_ios_api_key_here',
  android: 'goog_your_android_api_key_here',
  web: 'web_your_web_api_key_here' // For testing web builds
});

// Subscription products
export const SUBSCRIPTION_PLANS = {
  monthly: {
    id: 'pt_companion_monthly',
    title: 'Monthly Premium',
    description: 'Full access to all workouts and content',
    price: '$9.99/month',
    features: [
      'Unlimited personalized workouts',
      'Week-by-week content library',
      'Postpartum recovery program',
      'Pain relief exercises',
      'Exercise swap functionality',
      'Progress tracking',
      'Priority support'
    ]
  },
  yearly: {
    id: 'pt_companion_yearly',
    title: 'Yearly Premium',
    description: 'Best value - 2 months free!',
    price: '$99.99/year',
    originalPrice: '$119.88/year',
    savings: 'Save $19.89',
    features: [
      'All Monthly Premium features',
      '2 months free (16% savings)',
      'Exclusive yearly content updates',
      'Early access to new features'
    ]
  }
};

class SubscriptionService {
  constructor() {
    this.isInitialized = false;
    this.currentOffering = null;
    this.customerInfo = null;
  }

  async initialize() {
    try {
      if (this.isInitialized) return true;

      // Initialize RevenueCat
      await Purchases.configure({ 
        apiKey: REVENUECAT_API_KEY,
        appUserID: null, // Use anonymous user or set from your auth system
        observerMode: false, // Set to true if using your own paywall UI
        userDefaultsSuiteName: 'group.your.app.userDefaults' // iOS only
      });

      // Get current customer info
      this.customerInfo = await Purchases.getCustomerInfo();
      console.log('Customer info:', this.customerInfo);

      // Get current offering
      const offerings = await Purchases.getOfferings();
      this.currentOffering = offerings.current;
      console.log('Current offering:', this.currentOffering);

      this.isInitialized = true;
      return true;
    } catch (error) {
      console.error('Error initializing RevenueCat:', error);
      // For MVP/demo purposes, continue without RevenueCat
      this.isInitialized = true;
      return false;
    }
  }

  async getAvailablePackages() {
    try {
      await this.initialize();
      
      if (!this.currentOffering) {
        // Return mock packages for demo
        return this.getMockPackages();
      }

      return this.currentOffering.availablePackages;
    } catch (error) {
      console.error('Error getting packages:', error);
      return this.getMockPackages();
    }
  }

  getMockPackages() {
    // Mock packages for demo/testing
    return [
      {
        identifier: SUBSCRIPTION_PLANS.monthly.id,
        packageType: 'MONTHLY',
        product: {
          identifier: SUBSCRIPTION_PLANS.monthly.id,
          description: SUBSCRIPTION_PLANS.monthly.description,
          title: SUBSCRIPTION_PLANS.monthly.title,
          price: 9.99,
          priceString: SUBSCRIPTION_PLANS.monthly.price,
          currencyCode: 'USD',
          subscriptionPeriod: 'P1M'
        }
      },
      {
        identifier: SUBSCRIPTION_PLANS.yearly.id,
        packageType: 'ANNUAL',
        product: {
          identifier: SUBSCRIPTION_PLANS.yearly.id,
          description: SUBSCRIPTION_PLANS.yearly.description,
          title: SUBSCRIPTION_PLANS.yearly.title,
          price: 99.99,
          priceString: SUBSCRIPTION_PLANS.yearly.price,
          currencyCode: 'USD',
          subscriptionPeriod: 'P1Y'
        }
      }
    ];
  }

  async purchasePackage(packageToPurchase) {
    try {
      await this.initialize();

      if (Platform.OS === 'web') {
        // For web demo, simulate successful purchase
        console.log('Web demo: Simulating purchase of:', packageToPurchase.identifier);
        return {
          customerInfo: {
            entitlements: {
              active: {
                'premium': {
                  isActive: true,
                  willRenew: true,
                  productIdentifier: packageToPurchase.identifier,
                  purchaseDate: new Date().toISOString()
                }
              }
            }
          },
          productIdentifier: packageToPurchase.identifier,
          transactionDate: new Date().toISOString()
        };
      }

      // Real purchase for mobile
      const purchaseResult = await Purchases.purchasePackage(packageToPurchase);
      this.customerInfo = purchaseResult.customerInfo;
      
      return purchaseResult;
    } catch (error) {
      if (error.userCancelled) {
        throw new Error('Purchase was cancelled by user');
      } else {
        console.error('Purchase error:', error);
        throw new Error('Purchase failed. Please try again.');
      }
    }
  }

  async restorePurchases() {
    try {
      await this.initialize();

      if (Platform.OS === 'web') {
        // For web demo, check localStorage for demo purchases
        const demoPurchase = localStorage.getItem('demo_subscription');
        if (demoPurchase) {
          return JSON.parse(demoPurchase);
        }
        return null;
      }

      const customerInfo = await Purchases.restorePurchases();
      this.customerInfo = customerInfo;
      
      return customerInfo;
    } catch (error) {
      console.error('Error restoring purchases:', error);
      throw new Error('Failed to restore purchases');
    }
  }

  async getCustomerInfo() {
    try {
      await this.initialize();

      if (Platform.OS === 'web') {
        // Return demo customer info for web
        const demoPurchase = localStorage.getItem('demo_subscription');
        return demoPurchase ? JSON.parse(demoPurchase) : null;
      }

      const customerInfo = await Purchases.getCustomerInfo();
      this.customerInfo = customerInfo;
      
      return customerInfo;
    } catch (error) {
      console.error('Error getting customer info:', error);
      return null;
    }
  }

  async checkPremiumStatus() {
    try {
      const customerInfo = await this.getCustomerInfo();
      
      if (!customerInfo) return false;

      // Check if user has active premium entitlement
      const premiumEntitlement = customerInfo.entitlements?.active?.premium;
      return premiumEntitlement?.isActive || false;
    } catch (error) {
      console.error('Error checking premium status:', error);
      return false;
    }
  }

  async cancelSubscription() {
    try {
      if (Platform.OS === 'web') {
        // For web demo, remove from localStorage
        localStorage.removeItem('demo_subscription');
        return true;
      }

      // On mobile, direct user to system settings
      // RevenueCat doesn't handle cancellation directly
      return false; // Indicates that user needs to cancel through system
    } catch (error) {
      console.error('Error handling subscription cancellation:', error);
      return false;
    }
  }

  // Helper to save demo purchase on web
  saveDemoPurchase(packageIdentifier) {
    if (Platform.OS === 'web') {
      const demoPurchase = {
        entitlements: {
          active: {
            'premium': {
              isActive: true,
              willRenew: true,
              productIdentifier: packageIdentifier,
              purchaseDate: new Date().toISOString()
            }
          }
        }
      };
      localStorage.setItem('demo_subscription', JSON.stringify(demoPurchase));
    }
  }
}

// Export singleton instance
export const subscriptionService = new SubscriptionService();

// Utility functions
export const formatPrice = (price) => {
  if (typeof price === 'number') {
    return `$${price.toFixed(2)}`;
  }
  return price || 'Free';
};

export const getSubscriptionPeriod = (packageType) => {
  switch (packageType) {
    case 'MONTHLY': return 'month';
    case 'ANNUAL': return 'year';
    case 'WEEKLY': return 'week';
    default: return 'month';
  }
};