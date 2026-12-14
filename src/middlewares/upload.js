import path from 'node:path';
import multer from 'multer';
import { config } from '../config/config.js';
import {
  DEFAULT_UPLOADS_DIR,
  getImageStorage,
} from '../storage/imageStorage.js';
import { CSRF_FIELD } from '../utils/csrf.js';

export const uploadsDir = DEFAULT_UPLOADS_DIR;

const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
];

const MIME_EXTENSIONS = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

const fileFilter = (req, file, cb) => {
  if (!ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
    const error = new Error('Solo se permiten imágenes JPG, PNG, WEBP o GIF');
    error.status = 400;
    return cb(error);
  }

  return cb(null, true);
};

const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: { fileSize: config.uploadMaxSizeMb * 1024 * 1024 },
}).single('image');

export const generateImageFilename = (file) => {
  const originalExt = path.extname(file.originalname || '').toLowerCase();
  const extension = originalExt || MIME_EXTENSIONS[file.mimetype] || '.jpg';
  return `${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`;
};

export const uploadPublicationImage = (req, res, next) => {
  uploadMiddleware(req, res, (err) => {
    if (err) {
      return next(err);
    }

    // multer deja los campos del multipart en req.body. El token CSRF ya se
    // verificó con el de la URL (middlewares/csrf.js) y no debe llegar a Joi.
    if (req.body && CSRF_FIELD in req.body) {
      delete req.body[CSRF_FIELD];
    }

    if (req.file) {
      req.file.filename = generateImageFilename(req.file);
    }

    return next();
  });
};

export const saveUploadedImage = async (file) => {
  if (!file?.buffer) {
    return null;
  }

  const key = file.filename || generateImageFilename(file);
  const stored = await getImageStorage().save({
    buffer: file.buffer,
    key,
    contentType: file.mimetype,
  });

  return stored.url;
};

export const deleteStoredImage = async (imageUrl) => {
  if (!imageUrl) {
    return;
  }

  try {
    await getImageStorage().delete(imageUrl);
  } catch {
    // Evita que un fallo transitorio de borrado en disco/S3 rompa el flujo HTTP.
  }
};

// ---------------------------------------------------------------------------
// Foto de perfil
// ---------------------------------------------------------------------------

export const AVATAR_MAX_SIZE_MB = 2;

// Sin GIF: la foto de perfil no debe ser animada.
const AVATAR_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const avatarFileFilter = (req, file, cb) => {
  if (!AVATAR_IMAGE_TYPES.includes(file.mimetype)) {
    const error = new Error('La foto debe ser JPG, PNG o WEBP.');
    error.status = 400;
    return cb(error);
  }

  return cb(null, true);
};

const avatarMiddleware = multer({
  storage: multer.memoryStorage(),
  fileFilter: avatarFileFilter,
  limits: { fileSize: AVATAR_MAX_SIZE_MB * 1024 * 1024, files: 1 },
}).single('avatar');

// El tipo que declara el navegador se puede falsificar: se comprueba la
// firma real de los primeros bytes del archivo.
const detectImageType = (buffer) => {
  if (!buffer || buffer.length < 12) {
    return null;
  }

  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }

  const pngSignature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (pngSignature.every((byte, index) => buffer[index] === byte)) {
    return 'image/png';
  }

  if (
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return 'image/webp';
  }

  return null;
};

const redirectAvatarError = (res, message) =>
  res.redirect(`/profile/edit?error=${encodeURIComponent(message)}`);

export const uploadAvatarImage = (req, res, next) => {
  avatarMiddleware(req, res, (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return redirectAvatarError(
          res,
          `La foto no puede superar ${AVATAR_MAX_SIZE_MB} MB.`
        );
      }

      if (err.status === 400) {
        return redirectAvatarError(res, err.message);
      }

      if (err.name === 'MulterError') {
        return redirectAvatarError(
          res,
          'No se pudo leer la foto. Inténtalo de nuevo.'
        );
      }

      return next(err);
    }

    if (req.body && CSRF_FIELD in req.body) {
      delete req.body[CSRF_FIELD];
    }

    if (req.file) {
      const detectedType = detectImageType(req.file.buffer);

      if (!detectedType) {
        return redirectAvatarError(
          res,
          'El archivo no es una imagen JPG, PNG o WEBP válida.'
        );
      }

      // La extensión sale del contenido real, no del nombre que envía el navegador.
      req.file.mimetype = detectedType;
      req.file.filename = `avatar-${Date.now()}-${Math.round(
        Math.random() * 1e9
      )}${MIME_EXTENSIONS[detectedType]}`;
    }

    return next();
  });
};
