import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_UPLOADS_DIR = path.join(__dirname, '..', 'public', 'uploads');

/**
 * Contrato base para adaptadores de almacenamiento de imágenes.
 * Cualquier adaptador debe implementar:
 *  - save({ buffer, key, contentType }) => Promise<{ key, url }>
 *  - delete(imageUrlOrKey) => Promise<void>
 *  - resolveUrl(key) => string
 */
export class BaseImageStorage {
  // eslint-disable-next-line no-unused-vars
  async save(file) {
    throw new Error('Método save() no implementado.');
  }

  // eslint-disable-next-line no-unused-vars
  async delete(imageUrlOrKey) {
    throw new Error('Método delete() no implementado.');
  }

  // eslint-disable-next-line no-unused-vars
  resolveUrl(key) {
    throw new Error('Método resolveUrl() no implementado.');
  }
}

export class LocalImageStorage extends BaseImageStorage {
  constructor({ uploadsDir = DEFAULT_UPLOADS_DIR, publicPrefix = '/uploads' } = {}) {
    super();
    this.uploadsDir = uploadsDir;
    this.publicPrefix = publicPrefix.replace(/\/+$/, '');
  }

  resolveUrl(key) {
    const cleanKey = path.basename(String(key));
    return `${this.publicPrefix}/${cleanKey}`;
  }

  async save({ buffer, key }) {
    const cleanKey = path.basename(String(key));
    await fs.mkdir(this.uploadsDir, { recursive: true });
    const destination = path.join(this.uploadsDir, cleanKey);
    await fs.writeFile(destination, buffer);

    return {
      key: cleanKey,
      url: this.resolveUrl(cleanKey),
    };
  }

  async delete(imageUrlOrKey) {
    if (!imageUrlOrKey) {
      return;
    }

    const value = String(imageUrlOrKey);
    const isLocalPath = value.startsWith(`${this.publicPrefix}/`);
    const isPlainKey = !value.includes('/') && !value.includes('://');

    if (!isLocalPath && !isPlainKey) {
      return;
    }

    const filePath = path.join(this.uploadsDir, path.basename(value));
    try {
      await fs.unlink(filePath);
    } catch (error) {
      if (error?.code !== 'ENOENT') {
        throw error;
      }
    }
  }
}

export class S3ImageStorage extends BaseImageStorage {
  constructor({
    bucket,
    region = 'us-east-1',
    endpoint,
    accessKeyId,
    secretAccessKey,
    publicUrl,
    forcePathStyle = false,
    keyPrefix = 'uploads',
    client = null,
  } = {}) {
    super();

    if (!bucket) {
      throw new Error('S3ImageStorage requiere la opción "bucket" (S3_BUCKET).');
    }

    this.bucket = bucket;
    this.keyPrefix = String(keyPrefix || '').replace(/^\/+|\/+$/g, '');
    this.publicBaseUrl = this.#buildPublicBaseUrl({
      publicUrl,
      bucket,
      region,
      endpoint,
      forcePathStyle,
    });

    this.client =
      client ||
      new S3Client({
        region,
        ...(endpoint ? { endpoint } : {}),
        forcePathStyle: Boolean(forcePathStyle),
        ...(accessKeyId && secretAccessKey
          ? { credentials: { accessKeyId, secretAccessKey } }
          : {}),
      });
  }

  #buildPublicBaseUrl({ publicUrl, bucket, region, endpoint, forcePathStyle }) {
    if (publicUrl) {
      return String(publicUrl).replace(/\/+$/, '');
    }

    if (endpoint) {
      const cleanEndpoint = String(endpoint).replace(/\/+$/, '');
      if (forcePathStyle) {
        return `${cleanEndpoint}/${bucket}`;
      }
      const parsed = new URL(cleanEndpoint);
      return `${parsed.protocol}//${bucket}.${parsed.host}`;
    }

    return `https://${bucket}.s3.${region}.amazonaws.com`;
  }

  #toObjectKey(key) {
    const cleanKey = String(key).replace(/^\/+/, '');
    if (!this.keyPrefix) {
      return cleanKey;
    }
    return cleanKey.startsWith(`${this.keyPrefix}/`)
      ? cleanKey
      : `${this.keyPrefix}/${cleanKey}`;
  }

  resolveUrl(key) {
    const objectKey = this.#toObjectKey(key);
    return `${this.publicBaseUrl}/${objectKey}`;
  }

  #extractKeyFromUrl(imageUrlOrKey) {
    const value = String(imageUrlOrKey || '').trim();
    if (!value) {
      return null;
    }

    if (value.startsWith(`${this.publicBaseUrl}/`)) {
      return value.slice(this.publicBaseUrl.length + 1);
    }

    // Si es una URL externa de otro dominio o local (/uploads/...), no intentar borrarla del bucket.
    if (value.startsWith('/') || /^https?:\/\//i.test(value)) {
      return null;
    }

    return this.#toObjectKey(value);
  }

  async save({ buffer, key, contentType }) {
    const objectKey = this.#toObjectKey(key);

    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: objectKey,
        Body: buffer,
        ContentType: contentType || 'application/octet-stream',
      }),
    );

    return {
      key: objectKey,
      url: this.resolveUrl(objectKey),
    };
  }

  async delete(imageUrlOrKey) {
    const objectKey = this.#extractKeyFromUrl(imageUrlOrKey);
    if (!objectKey) {
      return;
    }

    await this.client.send(
      new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: objectKey,
      }),
    );
  }
}

export const createImageStorageFromEnv = (env = process.env) => {
  const driver = String(env.STORAGE_DRIVER || 'local')
    .trim()
    .toLowerCase();

  if (driver === 's3') {
    return new S3ImageStorage({
      bucket: env.S3_BUCKET,
      region: env.S3_REGION || 'us-east-1',
      endpoint: env.S3_ENDPOINT || undefined,
      accessKeyId: env.S3_ACCESS_KEY_ID || undefined,
      secretAccessKey: env.S3_SECRET_ACCESS_KEY || undefined,
      publicUrl: env.S3_PUBLIC_URL || undefined,
      forcePathStyle: String(env.S3_FORCE_PATH_STYLE || 'false').toLowerCase() === 'true',
    });
  }

  if (driver === 'local') {
    return new LocalImageStorage();
  }

  throw new Error(
    `STORAGE_DRIVER "${driver}" no soportado. Usa "local" o "s3".`,
  );
};

let activeStorage = null;

export const getImageStorage = () => {
  if (!activeStorage) {
    activeStorage = createImageStorageFromEnv();
  }
  return activeStorage;
};

export const setImageStorage = (storage) => {
  activeStorage = storage;
};
