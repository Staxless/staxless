export interface BrandStyle {
  name: string;
  colors: {
    primary: string;
    primaryHover: string;
    secondary: string;
    accent: string;
    success: string;
    warning: string;
    error: string;
    gradientStart?: string;
    gradientMiddle?: string;
    gradientEnd?: string;
    background: string;
    backgroundSecondary: string;
    backgroundTertiary: string;
    textPrimary: string;
    textSecondary: string;
    textMuted: string;
    border: string;
    borderLight: string;
  };
  typography: {
    fontFamily: string;
    headingWeight: string;
    bodyWeight: string;
    headingSize: {
      hero: string;
      h1: string;
      h2: string;
      h3: string;
    };
  };
  spacing: {
    section: string;
    container: string;
    cardPadding: string;
  };
  effects: {
    borderRadius: string;
    shadow: string;
    blur: string;
    gradient?: string;
    glassmorphism: boolean;
    animations: boolean;
  };
}

export const CUSTOM_STYLE: BrandStyle = {
  name: 'custom',
  colors: {
    primary: '#6366F1',
    primaryHover: '#4F46E5',
    secondary: '#8B5CF6',
    accent: '#22D3EE',
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    gradientStart: '#6366F1',
    gradientMiddle: '#8B5CF6',
    gradientEnd: '#22D3EE',
    background: '#0F172A',
    backgroundSecondary: '#1E293B',
    backgroundTertiary: '#334155',
    textPrimary: '#F8FAFC',
    textSecondary: '#CBD5E1',
    textMuted: '#94A3B8',
    border: '#334155',
    borderLight: '#475569',
  },
  typography: {
    fontFamily: '"Cabinet Grotesk"',
    headingWeight: 'font-bold',
    bodyWeight: 'font-normal',
    headingSize: {
      hero: 'text-5xl',
      h1: 'text-4xl',
      h2: 'text-3xl',
      h3: 'text-2xl',
    },
  },
  spacing: {
    section: 'py-12',
    container: 'max-w-7xl mx-auto px-4',
    cardPadding: 'p-6',
  },
  effects: {
    borderRadius: 'rounded-md',
    shadow: 'shadow-md',
    blur: 'backdrop-blur-sm',
    glassmorphism: false,
    animations: true,
  },
};

export const ACTIVE_STYLE: BrandStyle = CUSTOM_STYLE;

export const COMPANY_CONFIG = {
  name: 'YourSaaSName',
  tagline: 'Your Tagline Here',
  description: 'Describe your SaaS or business here.',
  website: 'https://yourdomain.com',
  email: 'support@yourdomain.com',
  phone: '+1 (555) 123-4567',
  address: '123 Your Street, City, State 12345',
};

export const CONTENT_CONFIG = {
  hero: {
    title: 'Welcome to YourSaaSName',
    titleHighlight: 'Highlight Text',
    titleEnd: '',
    subtitle: 'Describe what your SaaS does in one sentence.',
    primaryCTA: 'Get Started',
    secondaryCTA: 'Learn More',
  },
  features: {
    title: 'Features of YourSaaSName',
    subtitle: 'Describe the key features of your SaaS.',
    items: [
      {
        id: 'feature1',
        icon: 'Lock',
        title: 'Feature One',
        description: 'Describe the first feature of your SaaS.',
      },
      {
        id: 'feature2',
        icon: 'DollarSign',
        title: 'Feature Two',
        description: 'Describe the second feature of your SaaS.',
      },
      {
        id: 'feature3',
        icon: 'Users' ,
        title: 'Feature Three',
        description: 'Describe the third feature of your SaaS.',
      },
    ],
  },
  pricing: {
    title: 'Pricing Plans',
    subtitle: 'Choose the plan that fits your needs.',
  },
  faq: {
    title: 'Frequently Asked Questions',
    subtitle: 'Answers to common questions about YourSaaSName.',
    items: [
      {
        id: 'faq1',
        question: 'What does YourSaaSName do?',
        answer: 'Provide a brief answer to the question.',
      },
      {
        id: 'faq2',
        question: 'How do I get started?',
        answer: 'Provide a brief answer to the question.',
      },
    ],
  },
  cta: {
    title: 'Ready to Start?',
    subtitle: 'Join users who love YourSaaSName.',
    buttonText: 'Start Now',
  },
};

export const SOCIAL_CONFIG = {
  twitter: '@YourSaaSName',
  github: 'https://github.com/yourusername',
  linkedin: 'https://linkedin.com/company/yourcompany',
  discord: 'https://discord.gg/yourinvite',
};

export const NAVIGATION_CONFIG = {
  main: [
    { name: 'Features', href: '#features' },
    { name: 'Pricing', href: '#pricing' },
    { name: 'Docs', href: '/docs' },
    { name: 'Blog', href: '/blog' }, 
  ],
  footer: {
    product: [
      { name: 'Features', href: '#features' },
      { name: 'Pricing', href: '#pricing' },
      { name: 'Documentation', href: '/docs' },
    ],
    company: [
      { name: 'About', href: '/about' },
      { name: 'Contact', href: '/contact' },
    ],
    legal: [
      { name: 'Privacy Policy', href: '/legal/privacy' },
      { name: 'Terms of Service', href: '/legal/terms' },
    ],
  },
};

export const SEO_CONFIG = {
  title: 'YourSaaSName - Your SaaS Description',
  description: 'Describe your SaaS for search engines.',
  keywords: ['your', 'saas', 'keywords'],
  ogImage: '/your-og-image.png',
  twitterCard: 'summary_large_image',
};

export const BRAND_CONFIG = {
  style: ACTIVE_STYLE,
  company: COMPANY_CONFIG,
  content: CONTENT_CONFIG,
  social: SOCIAL_CONFIG,
  navigation: NAVIGATION_CONFIG,
  seo: SEO_CONFIG,
  brand: {
    logo: {
      text: 'Y',
      src: '/your-logo.png',
      size: {
        small: 24,
        medium: 32,
        large: 48,
      },
    },
    colors: ACTIVE_STYLE.colors,
    fonts: {
      heading: ACTIVE_STYLE.typography.fontFamily,
      body: ACTIVE_STYLE.typography.fontFamily,
    },
  },
};

export type BrandConfig = typeof BRAND_CONFIG;

export type BrandColors = BrandStyle['colors'];

export type NavigationItem = { name: string; href: string };