/**
 * Storage Abstraction Layer
 *
 * This handles audio file uploads. In development, files are stored locally.
 * In production, replace with S3, GCS, or Cloudflare R2.
 *
 * The interface is designed to be cloud-provider agnostic.
 */

import { v4 as uuid } from 'uuid';
import { writeFile, mkdir, unlink, readFile } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';

const UPLOAD_DIR = path.join(process.cwd(), 'uploads');
const ALLOWED_MIME_TYPES = [
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/m4a',
  'audio/x-m4a',
  'audio/mp4',
  'audio/webm',
  'audio/ogg',
];

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

export interface UploadResult {
  id: string;
  url: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
}

export interface StorageError {
  code: 'INVALID_TYPE' | 'FILE_TOO_LARGE' | 'UPLOAD_FAILED';
  message: string;
}

async function ensureUploadDir() {
  if (!existsSync(UPLOAD_DIR)) {
    await mkdir(UPLOAD_DIR, { recursive: true });
  }
}

/**
 * Upload an audio file
 */
export async function uploadAudio(
  file: File
): Promise<{ data?: UploadResult; error?: StorageError }> {
  try {
    // Validate mime type
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return {
        error: {
          code: 'INVALID_TYPE',
          message: `Invalid file type. Allowed: mp3, wav, m4a, webm, ogg`,
        },
      };
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return {
        error: {
          code: 'FILE_TOO_LARGE',
          message: `File too large. Maximum size is 50MB.`,
        },
      };
    }

    await ensureUploadDir();

    // Generate unique filename
    const ext = getExtension(file.type);
    const id = uuid();
    const filename = `${id}${ext}`;
    const filepath = path.join(UPLOAD_DIR, filename);

    // Write file
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(filepath, buffer);

    // In production, this would be a CDN URL
    const url = `/api/audio/${filename}`;

    return {
      data: {
        id,
        url,
        filename,
        mimeType: file.type,
        sizeBytes: file.size,
      },
    };
  } catch (err) {
    console.error('Upload failed:', err);
    return {
      error: {
        code: 'UPLOAD_FAILED',
        message: 'Failed to upload file. Please try again.',
      },
    };
  }
}

/**
 * Get a file from storage
 */
export async function getAudio(
  filename: string
): Promise<{ data?: Buffer; mimeType?: string; error?: string }> {
  try {
    const filepath = path.join(UPLOAD_DIR, filename);
    if (!existsSync(filepath)) {
      return { error: 'File not found' };
    }

    const buffer = await readFile(filepath);
    const mimeType = getMimeType(filename);

    return { data: buffer, mimeType };
  } catch (err) {
    console.error('Failed to read file:', err);
    return { error: 'Failed to read file' };
  }
}

/**
 * Delete a file from storage
 */
export async function deleteAudio(filename: string): Promise<boolean> {
  try {
    const filepath = path.join(UPLOAD_DIR, filename);
    if (existsSync(filepath)) {
      await unlink(filepath);
    }
    return true;
  } catch (err) {
    console.error('Failed to delete file:', err);
    return false;
  }
}

function getExtension(mimeType: string): string {
  const map: Record<string, string> = {
    'audio/mpeg': '.mp3',
    'audio/mp3': '.mp3',
    'audio/wav': '.wav',
    'audio/x-wav': '.wav',
    'audio/m4a': '.m4a',
    'audio/x-m4a': '.m4a',
    'audio/mp4': '.m4a',
    'audio/webm': '.webm',
    'audio/ogg': '.ogg',
  };
  return map[mimeType] || '.mp3';
}

function getMimeType(filename: string): string {
  const ext = path.extname(filename).toLowerCase();
  const map: Record<string, string> = {
    '.mp3': 'audio/mpeg',
    '.wav': 'audio/wav',
    '.m4a': 'audio/mp4',
    '.webm': 'audio/webm',
    '.ogg': 'audio/ogg',
  };
  return map[ext] || 'audio/mpeg';
}

/**
 * Production storage configuration
 *
 * For production, implement these functions to use your cloud provider:
 *
 * AWS S3:
 * - Use @aws-sdk/client-s3 and @aws-sdk/s3-request-presigner
 * - Generate presigned URLs for secure uploads
 *
 * Google Cloud Storage:
 * - Use @google-cloud/storage
 * - Configure signed URLs with expiration
 *
 * Cloudflare R2:
 * - S3-compatible API
 * - Great for edge delivery
 *
 * Example production config:
 *
 * export const storageConfig = {
 *   bucket: process.env.STORAGE_BUCKET!,
 *   region: process.env.STORAGE_REGION || 'us-east-1',
 *   cdnUrl: process.env.CDN_URL,
 * };
 */
