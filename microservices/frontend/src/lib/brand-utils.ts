import { BRAND_CONFIG, type BrandStyle, CUSTOM_STYLE } from '@config/brand-config';
import { AVAILABLE_STYLES } from './style-presets';

export function createCustomStyle(
  baseStyle: BrandStyle,
  overrides: Partial<BrandStyle>
): BrandStyle {
  return {
    ...baseStyle,
    ...overrides,
    colors: { ...baseStyle.colors, ...overrides.colors },
    typography: { ...baseStyle.typography, ...overrides.typography },
    spacing: { ...baseStyle.spacing, ...overrides.spacing },
    effects: { ...baseStyle.effects, ...overrides.effects },
  };
}

export function generateCSSVariables(style: BrandStyle = BRAND_CONFIG.style) {
  const { colors } = style;
  return {
    '--brand-primary': colors.primary,
    '--brand-primary-hover': colors.primaryHover,
    '--brand-secondary': colors.secondary,
    '--brand-accent': colors.accent,
    '--brand-success': colors.success,
    '--brand-warning': colors.warning,
    '--brand-error': colors.error,
    '--brand-gradient-start': colors.gradientStart || colors.primary,
    '--brand-gradient-middle': colors.gradientMiddle || colors.secondary,
    '--brand-gradient-end': colors.gradientEnd || colors.accent,
    '--brand-background': colors.background,
    '--brand-background-secondary': colors.backgroundSecondary,
    '--brand-background-tertiary': colors.backgroundTertiary,
    '--brand-text-primary': colors.textPrimary,
    '--brand-text-secondary': colors.textSecondary,
    '--brand-text-muted': colors.textMuted,
    '--brand-border': colors.border,
    '--brand-border-light': colors.borderLight,
  };
}

export function switchToStyle(styleName: string): BrandStyle {
  const styles = {
    custom: CUSTOM_STYLE,
  };
  return styles[styleName as keyof typeof styles] || CUSTOM_STYLE;
}

export function getBrandColor(colorName: keyof BrandStyle['colors']) {
  return BRAND_CONFIG.style.colors[colorName];
}

export function getCompanyInfo() {
  return BRAND_CONFIG.company;
}

export function getSocialLinks() {
  return BRAND_CONFIG.social;
}

export function getNavigation() {
  return BRAND_CONFIG.navigation;
}

export function getSEOConfig() {
  return BRAND_CONFIG.seo;
}

export function getStyleConfig() {
  return BRAND_CONFIG.style;
}

export function getAllAvailableStyles() {
  return {
    readwise: 'Readwise (Dark Gradient)',
    grok: 'Grok (Clean Minimal)',
    bannerbear: 'Bannerbear (Vibrant)',
    stripe: 'Stripe (Professional)',
    linear: 'Linear (Minimal Dark)',
    notion: 'Notion (Clean Light)',
    vercel: 'Vercel (Monochrome)',
  };
}

export function createBrandVariant(
  baseStyleName: string,
  customizations: Partial<BrandStyle>
) {
  const baseStyle =
    switchToStyle(baseStyleName) ||
    AVAILABLE_STYLES[baseStyleName as keyof typeof AVAILABLE_STYLES];
  if (!baseStyle) {
    throw new Error(`Style "${baseStyleName}" not found`);
  }
  return createCustomStyle(baseStyle, customizations);
}

export function generateStructuredData() {
  const { company, seo } = BRAND_CONFIG;
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: company.name,
    description: seo.description,
    url: company.website,
    email: company.email,
    telephone: company.phone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: company.address,
    },
    sameAs: [
      BRAND_CONFIG.social.twitter,
      BRAND_CONFIG.social.github,
      BRAND_CONFIG.social.linkedin,
    ].filter(Boolean),
  };
}

export function getStyleClasses() {
  const style = BRAND_CONFIG.style;
  return {
    section: style.spacing.section,
    container: style.spacing.container,
    cardPadding: style.spacing.cardPadding,
    borderRadius: style.effects.borderRadius,
    shadow: style.effects.shadow,
    blur: style.effects.blur,
    heroText: style.typography.headingSize.hero,
    h1Text: style.typography.headingSize.h1,
    h2Text: style.typography.headingSize.h2,
    h3Text: style.typography.headingSize.h3,
    headingWeight: style.typography.headingWeight,
    bodyWeight: style.typography.bodyWeight,
    fontFamily: `font-${style.typography.fontFamily.toLowerCase().replace(/\s+/g, '-')}`,
  };
}

export function applyStyleToElement(element: HTMLElement, style: BrandStyle) {
  const cssVars = Object.entries({
    '--brand-primary': style.colors.primary,
    '--brand-background': style.colors.background,
    '--brand-text-primary': style.colors.textPrimary,
  });
  for (const [property, value] of cssVars) {
    element.style.setProperty(property, value);
  }
}
