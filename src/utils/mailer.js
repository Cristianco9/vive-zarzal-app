import nodemailer from 'nodemailer';

let transport;

// Permite inyectar un transporte simulado en las pruebas
export const setTransport = (custom) => {
  transport = custom;
};

const getTransport = () => {
  if (transport) return transport;

  if (process.env.MAIL_TRANSPORT === 'json') {
    // No envía nada: devuelve el mensaje como JSON (desarrollo y pruebas)
    transport = nodemailer.createTransport({ jsonTransport: true });
  } else {
    transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === 'true',
      auth: process.env.SMTP_USER
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined,
    });
  }
  return transport;
};

export const sendMail = ({ to, subject, text, html }) =>
  getTransport().sendMail({
    from: process.env.MAIL_FROM || 'no-reply@vivezarzal.local',
    to,
    subject,
    text,
    html,
  });