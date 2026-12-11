export const languageCodes = ['en', 'hi', 'ml', 'ta', 'te', 'kn', 'bn', 'mr', 'gu', 'pa', 'as', 'brx', 'doi', 'ks', 'kok', 'mai', 'mni', 'ne', 'or', 'sa', 'sat', 'sd', 'ur'] as const;
export type Language = typeof languageCodes[number];
export const languageNameMap: Record<Language, string> = {
  en: 'English', hi: 'हिन्दी', ml: 'മലയാളം', ta: 'தமிழ்', te: 'తెలుగు', kn: 'ಕನ್ನಡ', bn: 'বাংলা', mr: 'मराठी', gu: 'ગુજરાતી', pa: 'ਪੰਜਾਬੀ',
  as: 'অসমীয়া', brx: 'बड़ो', doi: 'डोगरी', ks: 'کٲشُر', kok: 'कोंकणी', mai: 'मैथिली', mni: 'ꯃꯤꯇꯩ ꯂꯣꯟ', ne: 'नेपाली', or: 'ଓଡ଼ିଆ', sa: 'संस्कृतम्', sat: 'ᱥᱟᱱᱛᱟᱲᱤ', sd: 'سنڌي', ur: 'اردو',
};
export const aiLanguageNames: Record<Language, string> = {
  en: 'English', hi: 'Hindi in Devanagari', ml: 'Malayalam', ta: 'Tamil', te: 'Telugu', kn: 'Kannada', bn: 'Bengali', mr: 'Marathi', gu: 'Gujarati', pa: 'Punjabi in Gurmukhi',
  as: 'Assamese', brx: 'Bodo in Devanagari', doi: 'Dogri in Devanagari', ks: 'Kashmiri in Perso-Arabic script', kok: 'Konkani in Devanagari', mai: 'Maithili in Devanagari', mni: 'Manipuri in Meetei Mayek', ne: 'Nepali', or: 'Odia', sa: 'Sanskrit', sat: 'Santali in Ol Chiki', sd: 'Sindhi in Arabic script', ur: 'Urdu',
};
export const isLanguage = (value: unknown): value is Language => typeof value === 'string' && languageCodes.includes(value as Language);
export const languageDirection = (language: Language) => ['ur', 'ks', 'sd'].includes(language) ? 'rtl' : 'ltr';
