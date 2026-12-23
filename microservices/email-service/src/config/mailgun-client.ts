import formData from 'form-data';
import Mailgun from 'mailgun.js';
import { loadSecret } from '../lib/secrets-manager.js';

interface EmailData {
  from: string;
  to: string;
  subject: string;
  text?: string;
  html?: string;
  [key: string]: unknown;
}

interface SendResponse {
  id: string;
  message: string;
}

export interface MailgunClient {
  get: (path: string) => Promise<{ template: string }>;
  messages: () => { send: (data: EmailData) => Promise<SendResponse> };
}

export function createMailgunClient(): MailgunClient {
  const apiKey = loadSecret('MAILGUN_API_KEY') ?? process.env.MAILGUN_API_KEY;
  const domain = process.env.MAILGUN_DOMAIN;

  if (!apiKey) {
    throw new Error('Missing MAILGUN_API_KEY');
  }
  if (!domain) {
    throw new Error('Missing MAILGUN_DOMAIN');
  }

  const mailgun = new Mailgun(formData);
  const mg = mailgun.client({ username: 'api', key: apiKey });

  return {
    get: async (path: string) => {
      const domainTemplates = await mg.domains.domainTemplates.list(domain);
      const template = domainTemplates.items?.find(
        (t: { name: string }) => t.name === path
      );
      return { template: template?.version?.template || '' };
    },
    messages: () => ({
      send: async (data: EmailData): Promise<SendResponse> => {
        const messageData: Record<string, unknown> = {
          to: [data.to],
          from: data.from,
          subject: data.subject,
        };

        if (data.template) {
          messageData.template = data.template;
          if (data['h:X-Mailgun-Variables']) {
            messageData['h:X-Mailgun-Variables'] = data['h:X-Mailgun-Variables'];
          }
        } else {
          messageData.text = data.text || '';
          if (data.html) {
            messageData.html = data.html;
          }
        }

        // @ts-expect-error - Mailgun types don't include template fields
        const response = await mg.messages.create(domain, messageData);

        return {
          id: response.id || '',
          message: response.message || 'Message sent',
        };
      },
    }),
  } as MailgunClient;
}

export const mailgunClient = createMailgunClient();
