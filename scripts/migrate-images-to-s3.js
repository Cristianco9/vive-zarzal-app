import 'dotenv/config';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { Op } from 'sequelize';
import { sequelize } from '../src/libraries/DBConnection.js';
import { Publication } from '../src/db/models/index.js';
import {
  DEFAULT_UPLOADS_DIR,
  S3ImageStorage,
} from '../src/storage/imageStorage.js';

const MIME_BY_EXT = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.jfif': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
};

export const migrateLocalImagesToS3 = async ({
  uploadsDir = DEFAULT_UPLOADS_DIR,
  storage,
  deleteLocalAfter = false,
  logger = console,
} = {}) => {
  const s3Storage =
    storage ||
    new S3ImageStorage({
      bucket: process.env.S3_BUCKET,
      region: process.env.S3_REGION || 'us-east-1',
      endpoint: process.env.S3_ENDPOINT || undefined,
      accessKeyId: process.env.S3_ACCESS_KEY_ID || undefined,
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || undefined,
      publicUrl: process.env.S3_PUBLIC_URL || undefined,
      forcePathStyle:
        String(process.env.S3_FORCE_PATH_STYLE || 'false').toLowerCase() === 'true',
    });

  const publications = await Publication.findAll({
    where: {
      imageUrl: {
        [Op.like]: '/uploads/%',
      },
    },
    order: [['id', 'ASC']],
  });

  const stats = {
    total: publications.length,
    migrated: 0,
    missing: 0,
    failed: 0,
  };

  for (const publication of publications) {
    const filename = path.basename(publication.imageUrl);
    const localPath = path.join(uploadsDir, filename);

    let buffer;
    try {
      buffer = await fs.readFile(localPath);
    } catch (error) {
      if (error?.code === 'ENOENT') {
        stats.missing += 1;
        logger.warn(
          `[pub #${publication.id}] Archivo local no encontrado: ${localPath}`,
        );
        continue;
      }
      stats.failed += 1;
      logger.error(
        `[pub #${publication.id}] Error leyendo ${localPath}: ${error.message}`,
      );
      continue;
    }

    const ext = path.extname(filename).toLowerCase();
    const contentType = MIME_BY_EXT[ext] || 'application/octet-stream';

    try {
      const stored = await s3Storage.save({
        buffer,
        key: filename,
        contentType,
      });

      await publication.update({ imageUrl: stored.url });

      if (deleteLocalAfter) {
        await fs.unlink(localPath).catch(() => {});
      }

      stats.migrated += 1;
      logger.log(
        `[pub #${publication.id}] Migrada -> ${stored.url}`,
      );
    } catch (error) {
      stats.failed += 1;
      logger.error(
        `[pub #${publication.id}] Error subiendo a S3: ${error.message}`,
      );
    }
  }

  return stats;
};

const isMainModule =
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMainModule) {
  const deleteLocalAfter = process.argv.includes('--delete-local');

  (async () => {
    try {
      await sequelize.authenticate();
      const stats = await migrateLocalImagesToS3({ deleteLocalAfter });
      console.log(
        `Migración finalizada: ${stats.migrated}/${stats.total} migradas, ${stats.missing} no encontradas, ${stats.failed} con error.`,
      );
      if (stats.failed > 0) {
        process.exitCode = 1;
      }
    } catch (error) {
      console.error('No se pudo ejecutar la migración de imágenes:', error);
      process.exitCode = 1;
    } finally {
      await sequelize.close();
    }
  })();
}
