// Valores personalizados a partir del carnet (D1 = 8, D2 = 8)
export const BusinessRules = {
  OPENING_HOUR: 8,
  CLOSING_HOUR: 18, // 18 + (D2 mod 4) = 18 + (8 mod 4) = 18
  MAX_DURATION_HOURS: 4, // (D1 mod 3) + 2 = (8 mod 3) + 2 = 4
  SLOT_MINUTES: 30,
} as const;
