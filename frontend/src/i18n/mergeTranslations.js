export function mergeTranslations(defaultTranslations, selectedTranslations) {
  return { ...defaultTranslations, ...selectedTranslations };
}
