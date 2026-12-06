import { createContext, useContext, useEffect, useState } from 'react';

const DICTIONARY = {
  en: {
    brand: 'Sahulat',
    tagline: 'One App for Everyday Services',
    navServices: 'Services',
    navProviders: 'Providers',
    navHowItWorks: 'How It Works',
    navTrack: 'Track',
    signIn: 'Sign In',
    getStarted: 'Get Started',
    dashboard: 'Dashboard',
    heroTitle: 'Verified everyday services across Pakistan, tracked in real time.',
    heroSubtitle: 'Book CNIC-verified electricians, AC technicians, home physicians, and tutors across Karachi, Lahore, and Islamabad with atomic wallet payments.',
    exploreServices: 'Explore Services',
    searchPlaceholder: 'Search AC repair, physician, tutor, or area...',
    searchBtn: 'Search',
    verifiedPros: 'Browse Verified Pros',
    myBookings: 'My Bookings',
    wallet: 'Sahulat Wallet',
    notifications: 'Notifications',
    profile: 'Profile',
    helpFaq: 'Help & FAQ',
    signOut: 'Sign Out',
    bookNow: 'Book Service',
    payWithWallet: 'Pay with Sahulat Wallet',
    viewReceipt: 'View QR Receipt',
    cancelBooking: 'Cancel Booking',
    submitReview: 'Submit Review',
    simulatedNotice: 'Simulated Sahulat Wallet — Demo Transactions Only',
    langSwitchLabel: 'اردو',
  },
  ur: {
    brand: 'سہولت',
    tagline: 'روزمرہ خدمات کے لیے ایک ایپ',
    navServices: 'خدمات',
    navProviders: 'فراہم کنندگان',
    navHowItWorks: 'طریقہ کار',
    navTrack: 'ٹریکنگ',
    signIn: 'سائن ان',
    getStarted: 'شروع کریں',
    dashboard: 'ڈیش بورڈ',
    heroTitle: 'پاکستان بھر میں تصدیق شدہ روزمرہ خدمات، براہ راست ٹریکنگ کے ساتھ۔',
    heroSubtitle: 'کراچی، لاہور اور اسلام آباد میں شناختی کارڈ سے تصدیق شدہ الیکٹریشن، اے سی ٹیکنیشن، ڈاکٹر اور ٹیوٹر بُک کریں۔',
    exploreServices: 'خدمات دیکھیں',
    searchPlaceholder: 'اے سی مرمت، ڈاکٹر، ٹیوٹر یا علاقہ تلاش کریں...',
    searchBtn: 'تلاش',
    verifiedPros: 'تصدیق شدہ ماہرین',
    myBookings: 'میری بکنگز',
    wallet: 'سہولت والیٹ',
    notifications: 'اطلاعات',
    profile: 'پروفائل',
    helpFaq: 'مدد اور سوالات',
    signOut: 'لاگ آؤٹ',
    bookNow: 'سروس بُک کریں',
    payWithWallet: 'سہولت والیٹ سے ادائیگی کریں',
    viewReceipt: 'کیو آر رسید دیکھیں',
    cancelBooking: 'بکنگ منسوخ کریں',
    submitReview: 'ریویو جمع کریں',
    simulatedNotice: 'سہولت والیٹ (ڈیمو) — صرف آزمائشی لین دین',
    langSwitchLabel: 'English',
  },
};

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState('en');

  useEffect(() => {
    const dir = language === 'ur' ? 'rtl' : 'ltr';
    document.documentElement.dir = dir;
    document.documentElement.lang = language;
  }, [language]);

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === 'en' ? 'ur' : 'en'));
  };

  const t = (key) => DICTIONARY[language]?.[key] || DICTIONARY.en[key] || key;

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage, isRtl: language === 'ur', t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider');
  return ctx;
}
