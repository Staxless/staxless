export interface TemplateConfig {
  templateName: string;
  requiredVariables: string[];
  subject: string;
}

export interface TemplateConfigMap {
  [key: string]: TemplateConfig;
}

export const templateConfig: TemplateConfigMap = {
  'magic-link': {
    templateName: 'magic-link',
    requiredVariables: ['token', 'link'],
    subject: 'Your Magic Link',
  },
  welcome: {
    templateName: 'welcome-template',
    requiredVariables: ['name'],
    subject: 'Welcome to Our App!',
  },
  'purchase-confirmation': {
    templateName: 'purchase-confirmation-template',
    requiredVariables: ['orderId', 'items'],
    subject: 'Purchase Confirmation',
  },
};
