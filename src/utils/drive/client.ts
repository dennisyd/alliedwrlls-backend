import { google } from 'googleapis';

import { env } from '../../config/env.js';

const scopes = ['https://www.googleapis.com/auth/drive.file'];

const auth = new google.auth.JWT({
  email: env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
  key: env.GOOGLE_SERVICE_ACCOUNT_KEY,
  scopes
});

export const driveClient = google.drive({ version: 'v3', auth });
