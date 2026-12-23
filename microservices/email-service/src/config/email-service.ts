import { type TemplateConfigMap, templateConfig } from './email-config.js';

export interface SendEmailParams {
  templateKey: string;
  email: string;
  variables: Record<string, string | number | boolean>;
}

export interface EmailData {
  from: string;
  to: string;
  subject: string;
  template?: string;
  'h:X-Mailgun-Variables'?: string;
}

export interface EmailService {
  sendEmail: (params: SendEmailParams) => Promise<unknown>;
  templateConfig: TemplateConfigMap;
}

export function createEmailService(emailClient: {
  get: (path: string) => Promise<{ template: string }>;
  messages: () => { send: (data: EmailData) => Promise<unknown> };
}): EmailService {
  async function sendTemplatedEmail({
    templateKey,
    email,
    variables,
  }: SendEmailParams): Promise<unknown> {
    const config = templateConfig[templateKey];
    if (!config) {
      throw new Error('Invalid template key');
    }

    const missingVars = config.requiredVariables.filter(
      (key: string) => !(key in variables)
    );
    if (missingVars.length > 0) {
      throw new Error(`Missing variables: ${missingVars.join(', ')}`);
    }

    const data: EmailData = {
      from: `Your App <no-reply@${process.env.EMAIL_DOMAIN || 'example.com'}>`,
      to: email,
      subject: config.subject,
      template: config.templateName,
      'h:X-Mailgun-Variables': JSON.stringify(
        Object.entries(variables).reduce(
          (acc: Record<string, string | number | boolean>, [key, value]) => {
            acc[`${key}`] = value;
            return acc;
          },
          {}
        )
      ),
    };

    return await emailClient.messages().send(data);
  }

  return { sendEmail: sendTemplatedEmail, templateConfig };
}

export default createEmailService;
