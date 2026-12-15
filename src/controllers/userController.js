import { Op } from 'sequelize';
import { Publication, Role, User, UserDocument } from '../db/models/index.js';
import {
  publicationSummaryInclude,
  toPublicationCards,
} from './publicationController.js';
import { firstError, profileSchema } from '../schemas/index.js';
import { httpError } from '../utils/httpError.js';
import { sendVerificationEmail } from '../utils/emailVerification.js';
import {
  deleteStoredImage,
  saveUploadedImage,
} from '../middlewares/upload.js';
import { getOrCreateNotificationPreference } from '../utils/notificationService.js';
import { EMAIL_INTERVAL_OPTIONS } from './notificationPreferenceController.js';

export const showProfile = async (req, res) => {
  const user = await User.findByPk(req.params.id, {
    attributes: ['id', 'firstName', 'lastName', 'username', 'email', 'bio', 'avatarUrl', 'createdAt'],
    include: [
      {
        model: Role,
        as: 'roles',
        attributes: ['id', 'name', 'slug'],
        through: { attributes: [] },
      },
    ],
  });

  if (!user) {
    throw httpError(404, 'Usuario no encontrado.');
  }

  const publications = await Publication.findAll({
    where: { userId: user.id, isHidden: false },
    include: publicationSummaryInclude,
    order: [['createdAt', 'DESC']],
  });

  const isVerifiedUser =
    (await UserDocument.count({
      where: { userId: user.id, isVerified: true },
    })) > 0;

  return res.render('profile', {
    title: `${user.firstName} ${user.lastName}`,
    profileUser: user,
    isVerifiedUser,
    publications: await toPublicationCards(publications, req.currentUser),
  });
};

export const showEditProfile = async (req, res) => {
  const notificationPreference = await getOrCreateNotificationPreference(
    req.currentUser.id
  );

  return res.render('editProfile', {
    title: 'Editar perfil',
    values: req.currentUser,
    notificationPreference,
    emailIntervalOptions: EMAIL_INTERVAL_OPTIONS,
  });
};

export const updateProfile = async (req, res) => {
  const { error, value } = profileSchema.validate(req.body, {
    abortEarly: false,
  });

  if (error) {
    const notificationPreference = await getOrCreateNotificationPreference(
      req.currentUser.id
    );
    return res.status(400).render('editProfile', {
      title: 'Editar perfil',
      error: firstError(error),
      values: { ...req.currentUser.get({ plain: true }), ...req.body },
      notificationPreference,
      emailIntervalOptions: EMAIL_INTERVAL_OPTIONS,
    });
  }

  const emailOwner = await User.findOne({
    where: {
      email: value.email,
      id: { [Op.ne]: req.currentUser.id },
    },
  });

  if (emailOwner) {
    const notificationPreference = await getOrCreateNotificationPreference(
      req.currentUser.id
    );
    return res.status(409).render('editProfile', {
      title: 'Editar perfil',
      error: 'El correo ya está registrado por otra cuenta.',
      values: { ...req.currentUser.get({ plain: true }), ...req.body },
      notificationPreference,
      emailIntervalOptions: EMAIL_INTERVAL_OPTIONS,
    });
  }

  const emailChanged = value.email !== req.currentUser.email;

  await req.currentUser.update({
    firstName: value.firstName,
    lastName: value.lastName,
    email: value.email,
    bio: value.bio || null,
    ...(emailChanged ? { emailVerifiedAt: null } : {}),
  });

  if (emailChanged) {
    try {
      await sendVerificationEmail(req.currentUser);
    } catch (err) {
      // Si el correo falla, el cambio igual queda guardado
      console.error('Error al enviar la verificación de correo:', err);
    }
  }

  const message = emailChanged
    ? 'Perfil actualizado. Te enviamos un enlace para verificar tu nuevo correo.'
    : 'Perfil actualizado.';

  return res.redirect(
    `/users/${req.currentUser.id}?success=${encodeURIComponent(message)}`
  );
};

const redirectToEditProfile = (res, type, message) =>
  res.redirect(`/profile/edit?${type}=${encodeURIComponent(message)}`);

export const updateAvatar = async (req, res) => {
  if (!req.file) {
    return redirectToEditProfile(
      res,
      'error',
      'Selecciona una imagen para tu foto de perfil.'
    );
  }

  const previousAvatar = req.currentUser.avatarUrl;
  const newAvatar = await saveUploadedImage(req.file);

  try {
    await req.currentUser.update({ avatarUrl: newAvatar });
  } catch (err) {
    // Si no se pudo guardar en la base de datos, no dejar el archivo huérfano.
    await deleteStoredImage(newAvatar);
    throw err;
  }

  if (previousAvatar) {
    await deleteStoredImage(previousAvatar);
  }

  return redirectToEditProfile(res, 'success', 'Foto de perfil actualizada.');
};

export const removeAvatar = async (req, res) => {
  const previousAvatar = req.currentUser.avatarUrl;

  if (!previousAvatar) {
    return redirectToEditProfile(res, 'error', 'Todavía no tienes foto de perfil.');
  }

  await req.currentUser.update({ avatarUrl: null });
  await deleteStoredImage(previousAvatar);

  return redirectToEditProfile(res, 'success', 'Foto de perfil eliminada.');
};
