import { Op } from 'sequelize';
import { Role, User } from '../db/models/index.js';
import {
  hashPassword,
  signToken,
  verifyPassword,
} from '../utils/auth.js';
import {
  firstError,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from '../schemas/index.js';
import {
  findValidVerificationToken,
  markVerificationTokenUsed,
  sendVerificationEmail,
} from '../utils/emailVerification.js';
import { sendMail } from '../utils/mailer.js';
import {
  createResetToken,
  findValidResetToken,
  markResetTokenUsed,
} from '../utils/passwordReset.js';

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 24 * 60 * 60 * 1000,
};

const safeRedirect = (value) => {
  if (typeof value === 'string' && value.startsWith('/') && !value.startsWith('//')) {
    return value;
  }
  return '/';
};

export const showLogin = (req, res) => {
  if (req.currentUser) {
    return res.redirect('/');
  }
  return res.render('login', {
    title: 'Iniciar sesión',
    next: req.query.next || '',
    values: {},
  });
};

export const login = async (req, res) => {
  const { error, value } = loginSchema.validate(
    { identifier: req.body.identifier, password: req.body.password },
    { abortEarly: false }
  );

  if (error) {
    return res.status(400).render('login', {
      title: 'Iniciar sesión',
      error: firstError(error),
      values: { identifier: req.body.identifier },
      next: req.body.next || '',
    });
  }

  const user = await User.findOne({
    where: {
      [Op.or]: [{ username: value.identifier }, { email: value.identifier }],
    },
  });

  const passwordIsValid = user
    ? await verifyPassword(value.password, user.password)
    : false;

  if (!user || !passwordIsValid) {
    return res.status(401).render('login', {
      title: 'Iniciar sesión',
      error: 'Usuario o contraseña incorrectos.',
      values: { identifier: value.identifier },
      next: req.body.next || '',
    });
  }

  res.cookie('authentication', signToken(user), cookieOptions);
  return res.redirect(safeRedirect(req.body.next));
};

export const showRegister = (req, res) => {
  if (req.currentUser) {
    return res.redirect('/');
  }
  return res.render('register', { title: 'Crear cuenta', values: {} });
};

export const register = async (req, res) => {
  const { error, value } = registerSchema.validate(req.body, {
    abortEarly: false,
  });

  if (error) {
    return res.status(400).render('register', {
      title: 'Crear cuenta',
      error: firstError(error),
      values: req.body,
    });
  }

  const existingUser = await User.findOne({
    where: {
      [Op.or]: [{ username: value.username }, { email: value.email }],
    },
  });

  if (existingUser) {
    const message =
      existingUser.username === value.username
        ? 'El nombre de usuario ya está en uso.'
        : 'El correo ya está registrado.';

    return res.status(409).render('register', {
      title: 'Crear cuenta',
      error: message,
      values: req.body,
    });
  }

  const user = await User.create({
    firstName: value.firstName,
    lastName: value.lastName,
    username: value.username,
    email: value.email,
    password: await hashPassword(value.password),
  });

  const memberRole = await Role.findOne({ where: { slug: 'member' } });

  if (memberRole) {
    await user.addRole(memberRole);
  }

  try {
    await sendVerificationEmail(user);
  } catch (err) {
    // Si el correo falla, la cuenta igual queda creada
    console.error('Error al enviar la verificación de correo:', err);
  }

  return res.redirect(
    `/login?success=${encodeURIComponent('Cuenta creada. Ya puedes iniciar sesión.')}`
  );
};

export const logout = (req, res) => {
  res.clearCookie('authentication');
  return res.redirect(
    `/?success=${encodeURIComponent('Sesión cerrada correctamente.')}`
  );
};
const appUrl = () =>
  process.env.APP_URL || `http://localhost:${process.env.APP_PORT || 3377}`;

const FORGOT_MESSAGE =
  'Si el correo está registrado, te enviamos las instrucciones para restablecer tu contraseña.';

export const showForgotPassword = (req, res) => {
  if (req.currentUser) {
    return res.redirect('/');
  }
  return res.render('forgotPassword', {
    title: 'Recuperar contraseña',
    values: {},
  });
};

export const forgotPassword = async (req, res) => {
  const { error, value } = forgotPasswordSchema.validate(req.body, {
    abortEarly: false,
  });

  if (error) {
    return res.status(400).render('forgotPassword', {
      title: 'Recuperar contraseña',
      error: firstError(error),
      values: req.body,
    });
  }

  try {
    const user = await User.findOne({ where: { email: value.email } });

    if (user) {
      const token = await createResetToken(user.id);
      const link = `${appUrl()}/reset-password?token=${token}`;

      await sendMail({
        to: user.email,
        subject: 'Restablece tu contraseña',
        text: `Hola ${user.firstName}, usa este enlace para restablecer tu contraseña (vence en 1 hora): ${link}`,
        html: `<p>Hola ${user.firstName},</p><p>Usa este enlace para restablecer tu contraseña (vence en 1 hora):</p><p><a href="${link}">${link}</a></p><p>Si no lo pediste, ignora este correo.</p>`,
      });
    }
  } catch (err) {
    // No se informa al usuario: la respuesta es la misma exista o no el correo.
    console.error('Error al enviar la recuperación de contraseña:', err);
  }

  return res.redirect(`/login?success=${encodeURIComponent(FORGOT_MESSAGE)}`);
};

export const showResetPassword = async (req, res) => {
  if (req.currentUser) {
    return res.redirect('/');
  }

  const token = String(req.query.token || '');
  const record = token ? await findValidResetToken(token) : null;

  if (!record) {
    return res.status(400).render('resetPassword', {
      title: 'Restablecer contraseña',
      error: 'El enlace no es válido o ya venció. Solicita uno nuevo.',
      invalidToken: true,
      token: '',
    });
  }

  return res.render('resetPassword', {
    title: 'Restablecer contraseña',
    invalidToken: false,
    token,
  });
};

export const resetPassword = async (req, res) => {
  const { error, value } = resetPasswordSchema.validate(req.body, {
    abortEarly: false,
  });

  if (error) {
    return res.status(400).render('resetPassword', {
      title: 'Restablecer contraseña',
      error: firstError(error),
      invalidToken: false,
      token: req.body.token || '',
    });
  }

  const record = await findValidResetToken(value.token);

  if (!record) {
    return res.status(400).render('resetPassword', {
      title: 'Restablecer contraseña',
      error: 'El enlace no es válido o ya venció. Solicita uno nuevo.',
      invalidToken: true,
      token: '',
    });
  }

  const user = await User.findByPk(record.userId);

  if (!user) {
    return res.status(400).render('resetPassword', {
      title: 'Restablecer contraseña',
      error: 'El enlace no es válido o ya venció. Solicita uno nuevo.',
      invalidToken: true,
      token: '',
    });
  }

  await user.update({ password: await hashPassword(value.password) });
  await markResetTokenUsed(record);

  return res.redirect(
    `/login?success=${encodeURIComponent('Contraseña actualizada. Ya puedes iniciar sesión.')}`
  );
};
export const verifyEmail = async (req, res) => {
  const record = await findValidVerificationToken(req.query.token);
  const user = record ? await User.findByPk(record.userId) : null;

  if (!user) {
    return res.status(400).send('El enlace no es válido o ya venció.');
  }

  await user.update({ emailVerifiedAt: new Date() });
  await markVerificationTokenUsed(record);

  return res.redirect(
    `/?success=${encodeURIComponent('Correo verificado correctamente.')}`
  );
};
export const resendVerification = async (req, res) => {
  const user = await User.findByPk(req.currentUser.id);

  if (!user || user.emailVerifiedAt) {
    return res.redirect(
      `/?success=${encodeURIComponent('Tu correo ya está verificado.')}`
    );
  }

  try {
    await sendVerificationEmail(user);
  } catch (err) {
    console.error('Error al reenviar la verificación de correo:', err);
    return res.redirect(
      `/?error=${encodeURIComponent('No pudimos enviar el correo. Intenta de nuevo más tarde.')}`
    );
  }

  return res.redirect(
    `/?success=${encodeURIComponent('Te enviamos un nuevo enlace de verificación.')}`
  );
};