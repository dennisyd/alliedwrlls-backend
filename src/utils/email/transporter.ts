import nodemailer from 'nodemailer';

import { env, isProduction } from '../../config/env.js';

export const mailer = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: env.SMTP_PORT === 465,
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASSWORD
  }
});

export const sendMail = async (params: {
  to: string;
  subject: string;
  html: string;
}): Promise<void> => {
  if (!isProduction) {
    // eslint-disable-next-line no-console
    console.info('[mail debug]', params.subject, params.to);
  }
  await mailer.sendMail({
    from: env.SMTP_FROM,
    ...params
  });
};
