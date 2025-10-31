import { env } from '../../config/env.js';

const buildLink = (path: string) => `${env.APP_BASE_URL}${path}`;

export const passwordResetTemplate = (token: string): string => {
  const url = buildLink(`/reset-password?token=${encodeURIComponent(token)}`);
  return `<p>You requested a password reset. Click the link below to set a new password.</p>
  <p><a href="${url}">${url}</a></p>
  <p>If you did not request this, ignore this email.</p>`;
};

export const verifyEmailTemplate = (token: string): string => {
  const url = buildLink(`/verify-email?token=${encodeURIComponent(token)}`);
  return `<p>Welcome to Allied Well Drilling PO Management. Confirm your email address:</p>
  <p><a href="${url}">${url}</a></p>`;
};
