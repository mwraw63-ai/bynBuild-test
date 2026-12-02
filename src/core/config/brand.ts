export const APP_BRAND = {
  /** يمكن تعديل اسم التطبيق من هنا مركزيًا */
  name: 'مِدار',
  englishName: 'Medar',
  tagline: 'رحلة المعرفة والمنطق العربي',
  subtitle: 'تحديات ثقافية وألغاز ذكية بمسار متدرج',
  version: '1.0.0',
  developerSignature: 'Developed with precision by IYAD',
} as const;

export const REWARD_RULES = {
  xpPerCorrectDefault: 20,
  xpLevelCompletionBonus: 40,
  xpPerfectBonus: 50,
  coinsPerCorrect: 5,
  coinsPerStar: 15,
  dailyChallengeBaseCoins: 60,
  dailyChallengeStreakBonusPerDay: 10,
  maxStreakBonusCap: 70,
  xpPerUserLevel: 250,
  hintEliminateCost: 15,
  hintRevealCost: 20,
} as const;
