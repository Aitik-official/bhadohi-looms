export const TRANSLATIONS = {
  EN: {
    announcement: 'Express delivery and free returns within 30 days',
    seeDetails: 'See details',
    navHome: 'Home',
    navCollections: 'Collections',
    navJournal: 'Journal',
    navAbout: 'About',
    navPolicies: 'Policies',
    navContact: 'Contact',
    shopNow: 'Shop Now',
    ourCollection: 'Our Collection',
    shopByCategories: 'Shop By Categories',
    usefulLinks: 'USEFUL LINKS',
    quickLinks: 'QUICK LINKS',
    contactUs: 'CONTACT US',
    subscribeNewsletter: 'Subscribe Our Newsletter',
    subscribeBtn: 'Subscribe',
    addToCart: 'ADD TO CART',
    outOfStock: 'OUT OF STOCK',
    selectOptions: 'SELECT OPTIONS',
  },
  HI: {
    announcement: '30 दिनों के भीतर एक्सप्रेस डिलीवरी और मुफ्त रिटर्न',
    seeDetails: 'विवरण देखें',
    navHome: 'होम',
    navCollections: 'कलेक्शन',
    navJournal: 'जर्नल',
    navAbout: 'हमारे बारे में',
    navPolicies: 'नीतियाँ',
    navContact: 'संपर्क करें',
    shopNow: 'अभी खरीदें',
    ourCollection: 'हमारा कलेक्शन',
    shopByCategories: 'श्रेणियों के अनुसार खरीदें',
    usefulLinks: 'उपयोगी लिंक',
    quickLinks: 'त्वरित लिंक',
    contactUs: 'संपर्क करें',
    subscribeNewsletter: 'हमारे न्यूज़लेटर की सदस्यता लें',
    subscribeBtn: 'सदस्यता लें',
    addToCart: 'कार्ट में जोड़ें',
    outOfStock: 'स्टॉक समाप्त',
    selectOptions: 'विकल्प चुनें',
  },
} as const;

export type TranslationKey = keyof typeof TRANSLATIONS.EN;

export function translate(langCode: string, key: TranslationKey): string {
  const dict = TRANSLATIONS[langCode as keyof typeof TRANSLATIONS] || TRANSLATIONS.EN;
  return dict[key] || TRANSLATIONS.EN[key];
}
