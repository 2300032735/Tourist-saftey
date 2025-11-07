// Translation service for multilingual support
export const languages = {
  en: 'English',
  hi: 'हिन्दी',
  bn: 'বাংলা',
  te: 'తెలుగు',
  mr: 'मराठी',
  ta: 'தமிழ்',
  gu: 'ગુજરાતી',
  kn: 'ಕನ್ನಡ',
  ml: 'മലയാളം',
  pa: 'ਪੰਜਾਬੀ',
  or: 'ଓଡ଼ିଆ'
};

export const translations = {
  en: {
    // Common
    title: 'SafeTrip Guardian',
    subtitle: 'Smart Tourist Safety Monitoring System',
    welcome: 'Welcome',
    loading: 'Loading...',
    error: 'Error',
    success: 'Success',
    cancel: 'Cancel',
    confirm: 'Confirm',
    save: 'Save',
    edit: 'Edit',
    delete: 'Delete',
    view: 'View',
    close: 'Close',
    back: 'Back',
    next: 'Next',
    previous: 'Previous',
    search: 'Search',
    filter: 'Filter',
    sort: 'Sort',
    refresh: 'Refresh',
    logout: 'Logout',
    login: 'Login',
    signup: 'Sign Up',
    
    // Navigation
    overview: 'Overview',
    bookings: 'My Bookings',
    safety: 'Safety Alerts',
    digitalId: 'Digital ID',
    panicButton: 'Panic Button',
    locationTracking: 'Location Tracking',
    anomalies: 'Anomaly Detection',
    settings: 'Settings',
    admin: 'Admin',
    employees: 'Employees',
    tourists: 'Tourists',
    analytics: 'Analytics',
    
    // Dashboard
    activeBookings: 'Active Bookings',
    completedTrips: 'Completed Trips',
    currentLocation: 'Current Location',
    safetyScore: 'Safety Score',
    riskLevel: 'Risk Level',
    totalAlerts: 'Total Alerts',
    activeTourists: 'Active Tourists',
    safetyZones: 'Safety Zones',
    anomaliesDetected: 'Anomalies Detected',
    
    // Digital ID
    generateDigitalId: 'Generate Digital ID',
    digitalIdHash: 'Digital ID Hash',
    blockchainVerified: 'Blockchain Verified',
    immutable: 'Immutable',
    uniqueIdentity: 'Unique Identity',
    confirmed: 'Confirmed',
    secure: 'Secure',
    verified: 'Verified',
    generateQRCode: 'Generate QR Code',
    viewHistory: 'View History',
    updateSafetyScore: 'Update Safety Score',
    yourDigitalIdentity: 'Your Digital Identity',
    secureTamperProof: 'Secure, tamper-proof blockchain-based ID',
    
    // Safety & Alerts
    youAreInSafeZone: 'You are in a safe zone',
    recentAlerts: 'Recent Alerts',
    safetyAlertsMonitoring: 'Safety Alerts & Monitoring',
    currentLocationStatus: 'Current Location Status',
    triggerPanicAlert: 'Trigger Panic Alert',
    panicAlertTriggered: 'Panic Alert Triggered!',
    emergencyContactsNotified: 'Emergency contacts have been notified',
    policeNotified: 'Police have been notified',
    locationTrackingActive: 'Location tracking is active',
    locationTrackingStopped: 'Location tracking stopped',
    startLocationTracking: 'Start Location Tracking',
    stopLocationTracking: 'Stop Location Tracking',
    
    // Anomalies
    anomalyDetected: 'Anomaly Detected',
    falsePositive: 'Mark as False Positive',
    viewDetails: 'View Details',
    noAnomaliesDetected: 'No anomalies detected. Your behavior patterns are normal.',
    
    // Bookings
    bookNewService: 'Book New Service',
    noBookingsFound: 'No bookings found. Start by booking a service!',
    bookAService: 'Book a Service',
    assignedGuide: 'Assigned Guide',
    contact: 'Contact',
    
    // Settings
    language: 'Language',
    selectLanguage: 'Select Language',
    enableLocationTracking: 'Enable Location Tracking',
    autoSafetyCheck: 'Auto Safety Check',
    anomalyDetection: 'Anomaly Detection',
    
    // Admin
    activeAlerts: 'Active Alerts',
    safetyZonesManagement: 'Safety Zones Management',
    touristActivityHeatMap: 'Tourist Activity Heat Map',
    anomalyDetectionAnalytics: 'Anomaly Detection Analytics',
    realTimeTouristTracking: 'Real-time Tourist Tracking',
    efirReports: 'E-FIR Reports',
    analyticsDashboard: 'Analytics Dashboard',
    addNewZone: 'Add New Zone',
    highActivityZones: 'High Activity Zones',
    safetyScoreDistribution: 'Safety Score Distribution',
    peakHours: 'Peak Hours',
    alertResponseTimes: 'Alert Response Times',
    touristSafetyTrends: 'Tourist Safety Trends',
    zoneEffectiveness: 'Zone Effectiveness',
    systemHealth: 'System Health',
    generateEFIR: 'Generate E-FIR',
    acknowledge: 'Acknowledge',
    inProgress: 'In Progress',
    resolved: 'Resolved',
    active: 'Active',
    inactive: 'Inactive',
    
    // Risk Levels
    low: 'Low',
    medium: 'Medium',
    high: 'High',
    critical: 'Critical',
    
    // Zone Types
    safe: 'Safe',
    warning: 'Warning',
    danger: 'Danger',
    restricted: 'Restricted',
    
    // Alert Types
    panicButton: 'Panic Button',
    autoDetected: 'Auto Detected',
    manualTrigger: 'Manual Trigger',
    sos: 'SOS',
    
    // Anomaly Types
    locationDropoff: 'Location Drop-off',
    prolongedInactivity: 'Prolonged Inactivity',
    routeDeviation: 'Route Deviation',
    unusualMovement: 'Unusual Movement',
    batteryLow: 'Battery Low',
    signalLoss: 'Signal Loss',
    zoneViolation: 'Zone Violation',
    speedAnomaly: 'Speed Anomaly',
    
    // Status
    pending: 'Pending',
    acknowledged: 'Acknowledged',
    inProgress: 'In Progress',
    resolved: 'Resolved',
    cancelled: 'Cancelled'
  },
  
  hi: {
    // Common
    title: 'सुरक्षित यात्रा गार्जियन',
    subtitle: 'स्मार्ट पर्यटक सुरक्षा निगरानी प्रणाली',
    welcome: 'स्वागत है',
    loading: 'लोड हो रहा है...',
    error: 'त्रुटि',
    success: 'सफलता',
    cancel: 'रद्द करें',
    confirm: 'पुष्टि करें',
    save: 'सहेजें',
    edit: 'संपादित करें',
    delete: 'हटाएं',
    view: 'देखें',
    close: 'बंद करें',
    back: 'वापस',
    next: 'अगला',
    previous: 'पिछला',
    search: 'खोजें',
    filter: 'फिल्टर',
    sort: 'क्रमबद्ध करें',
    refresh: 'रिफ्रेश करें',
    logout: 'लॉगआउट',
    login: 'लॉगिन',
    signup: 'साइन अप',
    
    // Navigation
    overview: 'अवलोकन',
    bookings: 'मेरी बुकिंग',
    safety: 'सुरक्षा अलर्ट',
    digitalId: 'डिजिटल आईडी',
    panicButton: 'पैनिक बटन',
    locationTracking: 'लोकेशन ट्रैकिंग',
    anomalies: 'अनियमितता पहचान',
    settings: 'सेटिंग्स',
    admin: 'एडमिन',
    employees: 'कर्मचारी',
    tourists: 'पर्यटक',
    analytics: 'विश्लेषण',
    
    // Dashboard
    activeBookings: 'सक्रिय बुकिंग',
    completedTrips: 'पूर्ण यात्राएं',
    currentLocation: 'वर्तमान स्थान',
    safetyScore: 'सुरक्षा स्कोर',
    riskLevel: 'जोखिम स्तर',
    totalAlerts: 'कुल अलर्ट',
    activeTourists: 'सक्रिय पर्यटक',
    safetyZones: 'सुरक्षा क्षेत्र',
    anomaliesDetected: 'पता चली अनियमितताएं',
    
    // Digital ID
    generateDigitalId: 'डिजिटल आईडी जेनरेट करें',
    digitalIdHash: 'डिजिटल आईडी हैश',
    blockchainVerified: 'ब्लॉकचेन सत्यापित',
    immutable: 'अपरिवर्तनीय',
    uniqueIdentity: 'अद्वितीय पहचान',
    confirmed: 'पुष्टि की गई',
    secure: 'सुरक्षित',
    verified: 'सत्यापित',
    generateQRCode: 'QR कोड जेनरेट करें',
    viewHistory: 'इतिहास देखें',
    updateSafetyScore: 'सुरक्षा स्कोर अपडेट करें',
    yourDigitalIdentity: 'आपकी डिजिटल पहचान',
    secureTamperProof: 'सुरक्षित, छेड़छाड़-प्रूफ ब्लॉकचेन-आधारित आईडी',
    
    // Safety & Alerts
    youAreInSafeZone: 'आप सुरक्षित क्षेत्र में हैं',
    recentAlerts: 'हाल के अलर्ट',
    safetyAlertsMonitoring: 'सुरक्षा अलर्ट और निगरानी',
    currentLocationStatus: 'वर्तमान स्थान स्थिति',
    triggerPanicAlert: 'पैनिक अलर्ट ट्रिगर करें',
    panicAlertTriggered: 'पैनिक अलर्ट ट्रिगर!',
    emergencyContactsNotified: 'आपातकालीन संपर्कों को सूचित किया गया',
    policeNotified: 'पुलिस को सूचित किया गया',
    locationTrackingActive: 'लोकेशन ट्रैकिंग सक्रिय है',
    locationTrackingStopped: 'लोकेशन ट्रैकिंग रोक दी गई',
    startLocationTracking: 'लोकेशन ट्रैकिंग शुरू करें',
    stopLocationTracking: 'लोकेशन ट्रैकिंग रोकें',
    
    // Anomalies
    anomalyDetected: 'अनियमितता का पता चला',
    falsePositive: 'गलत सकारात्मक के रूप में चिह्नित करें',
    viewDetails: 'विवरण देखें',
    noAnomaliesDetected: 'कोई अनियमितता नहीं मिली। आपके व्यवहार पैटर्न सामान्य हैं।',
    
    // Bookings
    bookNewService: 'नई सेवा बुक करें',
    noBookingsFound: 'कोई बुकिंग नहीं मिली। सेवा बुक करके शुरू करें!',
    bookAService: 'एक सेवा बुक करें',
    assignedGuide: 'नियुक्त गाइड',
    contact: 'संपर्क करें',
    
    // Settings
    language: 'भाषा',
    selectLanguage: 'भाषा चुनें',
    enableLocationTracking: 'लोकेशन ट्रैकिंग सक्षम करें',
    autoSafetyCheck: 'स्वचालित सुरक्षा जांच',
    anomalyDetection: 'अनियमितता पहचान',
    
    // Admin
    activeAlerts: 'सक्रिय अलर्ट',
    safetyZonesManagement: 'सुरक्षा क्षेत्र प्रबंधन',
    touristActivityHeatMap: 'पर्यटक गतिविधि हीट मैप',
    anomalyDetectionAnalytics: 'अनियमितता पहचान विश्लेषण',
    realTimeTouristTracking: 'रियल-टाइम पर्यटक ट्रैकिंग',
    efirReports: 'ई-एफआईआर रिपोर्ट्स',
    analyticsDashboard: 'विश्लेषण डैशबोर्ड',
    addNewZone: 'नया क्षेत्र जोड़ें',
    highActivityZones: 'उच्च गतिविधि क्षेत्र',
    safetyScoreDistribution: 'सुरक्षा स्कोर वितरण',
    peakHours: 'पीक आवर',
    alertResponseTimes: 'अलर्ट प्रतिक्रिया समय',
    touristSafetyTrends: 'पर्यटक सुरक्षा रुझान',
    zoneEffectiveness: 'क्षेत्र प्रभावशीलता',
    systemHealth: 'सिस्टम स्वास्थ्य',
    generateEFIR: 'ई-एफआईआर जेनरेट करें',
    acknowledge: 'स्वीकार करें',
    inProgress: 'प्रगति में',
    resolved: 'हल',
    active: 'सक्रिय',
    inactive: 'निष्क्रिय',
    
    // Risk Levels
    low: 'कम',
    medium: 'मध्यम',
    high: 'उच्च',
    critical: 'गंभीर',
    
    // Zone Types
    safe: 'सुरक्षित',
    warning: 'चेतावनी',
    danger: 'खतरा',
    restricted: 'प्रतिबंधित',
    
    // Alert Types
    panicButton: 'पैनिक बटन',
    autoDetected: 'स्वचालित पहचान',
    manualTrigger: 'मैनुअल ट्रिगर',
    sos: 'एसओएस',
    
    // Anomaly Types
    locationDropoff: 'लोकेशन ड्रॉप-ऑफ',
    prolongedInactivity: 'लंबे समय तक निष्क्रियता',
    routeDeviation: 'मार्ग विचलन',
    unusualMovement: 'असामान्य गति',
    batteryLow: 'बैटरी कम',
    signalLoss: 'सिग्नल हानि',
    zoneViolation: 'क्षेत्र उल्लंघन',
    speedAnomaly: 'गति अनियमितता',
    
    // Status
    pending: 'लंबित',
    acknowledged: 'स्वीकृत',
    inProgress: 'प्रगति में',
    resolved: 'हल',
    cancelled: 'रद्द'
  }
};

// Get translation for current language
export const getTranslation = (key, language = 'en') => {
  const translation = translations[language] || translations.en;
  return translation[key] || key;
};

// Get all translations for a language
export const getTranslations = (language = 'en') => {
  return translations[language] || translations.en;
};

// Check if language is supported
export const isLanguageSupported = (language) => {
  return languages.hasOwnProperty(language);
};

// Get available languages
export const getAvailableLanguages = () => {
  return Object.entries(languages).map(([code, name]) => ({ code, name }));
};

// Format numbers according to language
export const formatNumber = (number, language = 'en') => {
  if (language === 'hi' || language === 'bn' || language === 'te' || language === 'ta' || language === 'gu' || language === 'kn' || language === 'ml' || language === 'pa' || language === 'or') {
    // Use Indian number system for Indian languages
    return new Intl.NumberFormat('en-IN').format(number);
  }
  return new Intl.NumberFormat(language).format(number);
};

// Format date according to language
export const formatDate = (date, language = 'en') => {
  const options = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  };
  
  if (language === 'hi') {
    return new Intl.DateTimeFormat('hi-IN', options).format(new Date(date));
  } else if (language === 'bn') {
    return new Intl.DateTimeFormat('bn-IN', options).format(new Date(date));
  } else if (language === 'te') {
    return new Intl.DateTimeFormat('te-IN', options).format(new Date(date));
  } else if (language === 'ta') {
    return new Intl.DateTimeFormat('ta-IN', options).format(new Date(date));
  } else if (language === 'gu') {
    return new Intl.DateTimeFormat('gu-IN', options).format(new Date(date));
  } else if (language === 'kn') {
    return new Intl.DateTimeFormat('kn-IN', options).format(new Date(date));
  } else if (language === 'ml') {
    return new Intl.DateTimeFormat('ml-IN', options).format(new Date(date));
  } else if (language === 'pa') {
    return new Intl.DateTimeFormat('pa-IN', options).format(new Date(date));
  } else if (language === 'or') {
    return new Intl.DateTimeFormat('or-IN', options).format(new Date(date));
  }
  
  return new Intl.DateTimeFormat(language, options).format(new Date(date));
};

export default {
  languages,
  translations,
  getTranslation,
  getTranslations,
  isLanguageSupported,
  getAvailableLanguages,
  formatNumber,
  formatDate
};
