import type { Language } from '../types';

export interface Translations {
  appName: string;
  tagline: string;
  indiaTimeLabel: string;
  allTimesEstimated: string;
  estimatedShort: string;
  estimatedBadge: string;
  adminPortal: string;
  publicView: string;
  fromLabel: string;
  toLabel: string;
  selectStop: string;
  swapStops: string;
  searchHint: string;
  nextBus: string;
  upcomingTrips: string;
  earlierTrips: string;
  tripsFound: string;
  noDirectBuses: string;
  noDirectBusesDetail: string;
  sameStopError: string;
  routeLabel: string;
  noRouteNumber: string;
  departure: string;
  arrival: string;
  duration: string;
  stopsCount: string;
  tapForTimeline: string;
  timelineTitle: string;
  close: string;
  lastVerified: string;
  directionOnlyNote: string;
  allBusesToday: string;
  liveDbConnected: string;
  previewModeBannerTitle: string;
  previewModeBannerBody: string;
  dbErrorTitle: string;
  retry: string;
  loading: string;
  // Admin strings
  adminTitle: string;
  adminSubtitle: string;
  emailLabel: string;
  passwordLabel: string;
  signIn: string;
  signingIn: string;
  signOut: string;
  notAuthorizedTitle: string;
  notAuthorizedBody: string;
  adminNeedsSupabase: string;
  tabTrips: string;
  tabRoutes: string;
  addTrip: string;
  editTrip: string;
  deleteTrip: string;
  addRoute: string;
  editRoute: string;
  deleteRoute: string;
  operatorLabel: string;
  routeNumberLabel: string;
  routeNumberHint: string;
  originLabel: string;
  destinationLabel: string;
  departureTime24: string;
  arrivalTime24: string;
  verifiedDateLabel: string;
  linkedRouteLabel: string;
  noneOption: string;
  stopsSectionTitle: string;
  addStop: string;
  stopNamePlaceholder: string;
  stopTime24Label: string;
  copyStopsFrom: string;
  copyStopsButton: string;
  moveUp: string;
  moveDown: string;
  removeStop: string;
  outOfOrderWarning: string;
  saveChanges: string;
  saving: string;
  cancel: string;
  confirmDeleteTrip: string;
  confirmDeleteRoute: string;
  savedToast: string;
  deletedToast: string;
  copiedStopsToast: string;
  timeStoredNote: string;
  footerNote: string;
  noMoreToday: string;
  firstBusTomorrow: string;
}

export const translations: Record<Language, Translations> = {
  en: {
    appName: 'Namba Oru Bus',
    tagline: 'Salem public bus timings',
    indiaTimeLabel: 'IST',
    allTimesEstimated: 'All times shown are estimated (India Standard Time, 12-hour format).',
    estimatedShort: 'Est.',
    estimatedBadge: 'Estimated time',
    adminPortal: 'Admin',
    publicView: 'Timings',
    fromLabel: 'From',
    toLabel: 'To',
    selectStop: 'Select stop',
    swapStops: 'Swap',
    searchHint: 'Choose boarding and destination stops to see matching buses in the direction of travel.',
    nextBus: 'Next bus',
    upcomingTrips: 'Later today',
    earlierTrips: 'Earlier today',
    tripsFound: 'buses found',
    noDirectBuses: 'No buses in this direction',
    noDirectBusesDetail: 'Try reversing From and To, or choose different stops along a route.',
    sameStopError: 'Please choose two different stops.',
    routeLabel: 'Route',
    noRouteNumber: 'No route #',
    departure: 'Departure',
    arrival: 'Arrival',
    duration: 'Duration',
    stopsCount: 'stops',
    tapForTimeline: 'Tap for stop timeline',
    timelineTitle: 'Stop timeline',
    close: 'Close',
    lastVerified: 'Last verified',
    directionOnlyNote: 'Shows only buses travelling from your boarding stop toward your destination.',
    allBusesToday: 'All today’s trips',
    liveDbConnected: 'Live shared database',
    previewModeBannerTitle: 'Database setup pending — showing read-only starting schedule',
    previewModeBannerBody: 'Connect Supabase in .env (VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY) to enable shared real-time updates and server-secured Admin editing. No data is stored in browser storage.',
    dbErrorTitle: 'Unable to load bus timings from the database',
    retry: 'Retry',
    loading: 'Loading bus timings…',
    adminTitle: 'Admin Console',
    adminSubtitle: 'Server-secured schedule management for Namba Oru Bus',
    emailLabel: 'Email',
    passwordLabel: 'Password',
    signIn: 'Sign in',
    signingIn: 'Signing in…',
    signOut: 'Sign out',
    notAuthorizedTitle: 'Access denied',
    notAuthorizedBody: 'Your account is signed in, but it is not registered as an admin in the database (public.admin_users). Permissions are enforced on the server.',
    adminNeedsSupabase: 'Admin login and editing require a connected Supabase database so authentication and permissions are enforced on the server.',
    tabTrips: 'Trips',
    tabRoutes: 'Routes',
    addTrip: 'Add trip',
    editTrip: 'Edit trip',
    deleteTrip: 'Delete trip',
    addRoute: 'Add route',
    editRoute: 'Edit route',
    deleteRoute: 'Delete route',
    operatorLabel: 'Operator / Bus name',
    routeNumberLabel: 'Route number',
    routeNumberHint: 'Optional — leave blank if none',
    originLabel: 'From (origin)',
    destinationLabel: 'To (destination)',
    departureTime24: 'Departure (24-hr IST)',
    arrivalTime24: 'Arrival (24-hr IST)',
    verifiedDateLabel: 'Last verified date',
    linkedRouteLabel: 'Linked route',
    noneOption: 'Standalone trip',
    stopsSectionTitle: 'Stops in travel order',
    addStop: 'Add stop',
    stopNamePlaceholder: 'Stop name',
    stopTime24Label: 'Est. time (24-hr)',
    copyStopsFrom: 'Copy stop list from trip',
    copyStopsButton: 'Copy stops',
    moveUp: 'Move up',
    moveDown: 'Move down',
    removeStop: 'Remove stop',
    outOfOrderWarning: 'Stop time out of order',
    saveChanges: 'Save',
    saving: 'Saving…',
    cancel: 'Cancel',
    confirmDeleteTrip: 'Delete this trip and all its stops?',
    confirmDeleteRoute: 'Delete this route? Linked trips will stay as standalone trips.',
    savedToast: 'Saved to shared database',
    deletedToast: 'Deleted from shared database',
    copiedStopsToast: 'Stop list copied — adjust the times below',
    timeStoredNote: 'Times are stored in 24-hour format and displayed as 12-hour estimated IST on the public page.',
    footerNote: 'Namba Oru Bus · Salem, Tamil Nadu · Times are estimated · Live GPS tracking ready (coming later)',
    noMoreToday: 'No more buses remaining today. Showing earlier trips below.',
    firstBusTomorrow: 'First bus tomorrow',
  },
  ta: {
    appName: 'நம்ம ஊரு பஸ்',
    tagline: 'சேலம் பொதுப் பேருந்து நேரங்கள்',
    indiaTimeLabel: 'இந்திய நேரம்',
    allTimesEstimated: 'காட்டப்படும் அனைத்து நேரங்களும் தோராயமானவை (இந்திய நேரம், 12 மணி நேர வடிவம்).',
    estimatedShort: 'தோரா.',
    estimatedBadge: 'தோராய நேரம்',
    adminPortal: 'நிர்வாகம்',
    publicView: 'நேரங்கள்',
    fromLabel: 'புறப்படும் இடம்',
    toLabel: 'சேரும் இடம்',
    selectStop: 'நிறுத்தத்தைத் தேர்ந்தெடுக்கவும்',
    swapStops: 'மாற்றுக',
    searchHint: 'பேருந்து செல்லும் திசையில் உள்ள பேருந்துகளைப் பார்க்க, புறப்படும் மற்றும் சேரும் நிறுத்தங்களைத் தேர்ந்தெடுக்கவும்.',
    nextBus: 'அடுத்த பேருந்து',
    upcomingTrips: 'இன்றைய அடுத்த பேருந்துகள்',
    earlierTrips: 'இன்று முன்பு சென்றவை',
    tripsFound: 'பேருந்துகள் உள்ளன',
    noDirectBuses: 'இந்த திசையில் பேருந்துகள் இல்லை',
    noDirectBusesDetail: 'புறப்படும் மற்றும் சேரும் இடங்களை மாற்றிப் பார்க்கவும் அல்லது வேறு நிறுத்தத்தைத் தேர்ந்தெடுக்கவும்.',
    sameStopError: 'தயவுசெய்து இரண்டு வெவ்வேறு நிறுத்தங்களைத் தேர்ந்தெடுக்கவும்.',
    routeLabel: 'வழித்தடம்',
    noRouteNumber: 'எண் இல்லை',
    departure: 'புறப்பாடு',
    arrival: 'வருகை',
    duration: 'பயண நேரம்',
    stopsCount: 'நிறுத்தங்கள்',
    tapForTimeline: 'நிறுத்தப் பட்டியலுக்குத் தட்டவும்',
    timelineTitle: 'நிறுத்த நேரப் பட்டியல்',
    close: 'மூடு',
    lastVerified: 'கடைசி சரிபார்ப்பு',
    directionOnlyNote: 'நீங்கள் தேர்ந்தெடுத்த நிறுத்தத்திலிருந்து சேரும் திசையில் செல்லும் பேருந்துகள் மட்டுமே காட்டப்படும்.',
    allBusesToday: 'இன்றைய அனைத்துப் பயணங்கள்',
    liveDbConnected: 'நேரடி பொதுத் தரவுத்தளம்',
    previewModeBannerTitle: 'தரவுத்தளம் இணைக்கப்படவில்லை — ஆரம்ப நேர அட்டவணை மட்டும் (படிக்க மட்டும்)',
    previewModeBannerBody: 'நேரடி புதுப்பிப்புகளுக்கும் நிர்வாக மாற்றங்களுக்கும் .env கோப்பில் Supabase விவரங்களை (VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY) சேர்க்கவும். உலாவி சேமிப்பகம் பயன்படுத்தப்படவில்லை.',
    dbErrorTitle: 'தரவுத்தளத்திலிருந்து தகவல்களைப் பெற முடியவில்லை',
    retry: 'மீண்டும் முயற்சிக்கவும்',
    loading: 'பேருந்து நேரங்கள் ஏற்றப்படுகின்றன…',
    adminTitle: 'நிர்வாகப் பகுதி',
    adminSubtitle: 'நம்ம ஊரு பஸ் — பாதுகாக்கப்பட்ட நேர மேலாண்மை',
    emailLabel: 'மின்னஞ்சல்',
    passwordLabel: 'கடவுச்சொல்',
    signIn: 'உள்நுழை',
    signingIn: 'உள்நுழைகிறது…',
    signOut: 'வெளியேறு',
    notAuthorizedTitle: 'அனுமதி மறுக்கப்பட்டது',
    notAuthorizedBody: 'உங்கள் கணக்கு உள்நுழைந்துள்ளது, ஆனால் நிர்வாகிப் பட்டியலில் (public.admin_users) இல்லை. அனுமதிகள் சேவையகத்தில் சரிபார்க்கப்படுகின்றன.',
    adminNeedsSupabase: 'பாதுகாப்பான நிர்வாக உள்நுழைவு மற்றும் மாற்றங்களுக்கு Supabase தரவுத்தளம் இணைக்கப்பட்டிருக்க வேண்டும்.',
    tabTrips: 'பயணங்கள்',
    tabRoutes: 'வழித்தடங்கள்',
    addTrip: 'பயணம் சேர்',
    editTrip: 'பயணம் திருத்து',
    deleteTrip: 'பயணம் நீக்கு',
    addRoute: 'வழித்தடம் சேர்',
    editRoute: 'வழித்தடம் திருத்து',
    deleteRoute: 'வழித்தடம் நீக்கு',
    operatorLabel: 'பேருந்து / நிறுவனப் பெயர்',
    routeNumberLabel: 'வழித்தட எண்',
    routeNumberHint: 'விருப்பம் — இல்லையெனில் காலியாக விடவும்',
    originLabel: 'புறப்பாடு (தொடக்கம்)',
    destinationLabel: 'சேரும் இடம் (முடிவு)',
    departureTime24: 'புறப்பாடு (24 மணி நேரம்)',
    arrivalTime24: 'வருகை (24 மணி நேரம்)',
    verifiedDateLabel: 'கடைசி சரிபார்ப்பு தேதி',
    linkedRouteLabel: 'இணைக்கப்பட்ட வழித்தடம்',
    noneOption: 'தனிப் பயணம்',
    stopsSectionTitle: 'பயண வரிசையில் நிறுத்தங்கள்',
    addStop: 'நிறுத்தம் சேர்',
    stopNamePlaceholder: 'நிறுத்தப் பெயர்',
    stopTime24Label: 'தோரா. நேரம் (24 மணி)',
    copyStopsFrom: 'வேறு பயணத்தின் நிறுத்தங்களை நகலெடு',
    copyStopsButton: 'நகலெடு',
    moveUp: 'மேலே நகர்த்து',
    moveDown: 'கீழே நகர்த்து',
    removeStop: 'நீக்கு',
    outOfOrderWarning: 'நிறுத்த நேரம் வரிசையில் இல்லை',
    saveChanges: 'சேமி',
    saving: 'சேமிக்கிறது…',
    cancel: 'ரத்து',
    confirmDeleteTrip: 'இந்தப் பயணம் மற்றும் அனைத்து நிறுத்தங்களையும் நீக்கவா?',
    confirmDeleteRoute: 'இந்த வழித்தடத்தை நீக்கவா? இணைக்கப்பட்ட பயணங்கள் தனிப் பயணங்களாக இருக்கும்.',
    savedToast: 'பொதுத் தரவுத்தளத்தில் சேமிக்கப்பட்டது',
    deletedToast: 'பொதுத் தரவுத்தளத்திலிருந்து நீக்கப்பட்டது',
    copiedStopsToast: 'நிறுத்தப் பட்டியல் நகலெடுக்கப்பட்டது — நேரங்களை மாற்றவும்',
    timeStoredNote: 'நேரங்கள் 24 மணி நேர வடிவத்தில் சேமிக்கப்பட்டு, பொதுப் பக்கத்தில் 12 மணி நேரத் தோராய இந்திய நேரமாகக் காட்டப்படும்.',
    footerNote: 'நம்ம ஊரு பஸ் · சேலம், தமிழ்நாடு · அனைத்து நேரங்களும் தோராயமானவை',
    noMoreToday: 'இன்று இனி பேருந்துகள் இல்லை. முன்பு சென்ற பேருந்துகள் கீழே காட்டப்படுகின்றன.',
    firstBusTomorrow: 'நாளை முதல் பேருந்து',
  },
};
