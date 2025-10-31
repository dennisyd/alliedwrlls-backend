import { Readable } from 'stream';

import { env } from '../../config/env.js';
import { driveClient } from '../../utils/drive/client.js';

const findFolder = async (name: string, parentId: string) => {
  const res = await driveClient.files.list({
    q: `'${parentId}' in parents and name='${name.replace(/'/g, "\\'")}' and mimeType='application/vnd.google-apps.folder' and trashed = false`,
    fields: 'files(id, name)',
    pageSize: 1
  });
  return res.data.files?.[0];
};

const createFolder = async (name: string, parentId: string) => {
  const res = await driveClient.files.create({
    requestBody: {
      name,
      mimeType: 'application/vnd.google-apps.folder',
      parents: [parentId]
    },
    fields: 'id, name'
  });
  return res.data;
};

export const ensureFolderTree = async (segments: string[]) => {
  let parentId = env.GOOGLE_DRIVE_ROOT_FOLDER_ID;
  for (const segment of segments) {
    const trimmed = segment.trim();
    if (!trimmed) continue;
    const existing = await findFolder(trimmed, parentId);
    if (existing) {
      parentId = existing.id!;
    } else {
      const created = await createFolder(trimmed, parentId);
      parentId = created.id!;
    }
  }
  return parentId;
};

export const uploadPdfToDrive = async ({
  buffer,
  name,
  folderId
}: {
  buffer: Buffer;
  name: string;
  folderId: string;
}) => {
  const res = await driveClient.files.create({
    requestBody: {
      name,
      parents: [folderId]
    },
    media: {
      mimeType: 'application/pdf',
      body: Readable.from(buffer)
    },
    fields: 'id, webViewLink, name'
  });
  return res.data;
};

export const deleteDriveFile = async (fileId?: string) => {
  if (!fileId) return;
  try {
    await driveClient.files.delete({ fileId });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.warn('Failed to delete drive file', error);
  }
};

export const getDriveStatus = async () => {
  const res = await driveClient.about.get({ fields: 'user, storageQuota' });
  return res.data;
};
