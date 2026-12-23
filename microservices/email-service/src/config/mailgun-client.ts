import formData from 'form-data';
import Mailgun from 'mailgun.js';
import type { MailgunMessageData } from 'mailgun.js/definitions';
import { loadSecret } from '../lib/secrets-manager.js';

interface EmailData {
  from: string;
  to: string;
  subject: string;
  text?: string;
  html?: string;
  template?: string;
  'h:X-Mailgun-Variables'?: string;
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
        const base = { to: [data.to], from: data.from, subject: data.subject };
        const variables = data['h:X-Mailgun-Variables'];
        const messageData: MailgunMessageData = data.template
          ? {
              ...base,
              template: data.template,
              ...(variables ? { 'h:X-Mailgun-Variables': variables } : {}),
            }
          : {
              ...base,
              text: data.text || '',
              ...(data.html ? { html: data.html } : {}),
            };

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
