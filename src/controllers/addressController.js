import Joi from 'joi';
import { Op } from 'sequelize';
import { City, Department, UserAddress } from '../db/models/index.js';
import { sequelize } from '../libraries/DBConnection.js';
import { firstError } from '../schemas/index.js';
import { httpError } from '../utils/httpError.js';

const addressSchema = Joi.object({
  label: Joi.string().trim().max(50).required().label('etiqueta'),
  line1: Joi.string().trim().max(100).required().label('dirección'),
  line2: Joi.string().trim().max(100).allow('').default('').label('complemento'),
  postalCode: Joi.string()
    .trim()
    .max(20)
    .allow('')
    .default('')
    .label('código postal'),
  cityId: Joi.number().integer().positive().required().label('ciudad'),
  isPrimary: Joi.boolean()
    .truthy('on', 'true', '1')
    .falsy('off', 'false', '0', '')
    .default(false),
}).messages({
  'string.empty': 'El campo {#label} es obligatorio.',
  'any.required': 'El campo {#label} es obligatorio.',
  'string.max': 'El campo {#label} no puede superar {#limit} caracteres.',
  'number.base': 'El campo {#label} no es válido.',
  'number.integer': 'El campo {#label} no es válido.',
  'number.positive': 'El campo {#label} no es válido.',
});

const toPlainCity = (city) => {
  const data = city.get({ plain: true });
  return { id: data.id, name: `${data.name}, ${data.department?.name || ''}` };
};

const loadCities = async () => {
  const cities = await City.findAll({
    attributes: ['id', 'name'],
    include: [{ model: Department, as: 'department', attributes: ['name'] }],
    order: [['name', 'ASC']],
  });

  return cities.map(toPlainCity);
};

const findOwnAddress = async (id, user) => {
  const addressId = Number(id);
  const address = Number.isInteger(addressId)
    ? await UserAddress.findByPk(addressId)
    : null;

  if (!address) {
    throw httpError(404, 'Dirección no encontrada.');
  }

  if (address.userId !== user.id) {
    throw httpError(403, 'No tienes permiso para modificar esta dirección.');
  }

  return address;
};

const back = (res, type, message) =>
  res.redirect(`/profile/addresses?${type}=${encodeURIComponent(message)}`);

export const list = async (req, res) => {
  const addresses = await UserAddress.findAll({
    where: { userId: req.currentUser.id },
    include: [
      {
        model: City,
        as: 'city',
        attributes: ['id', 'name'],
        include: [{ model: Department, as: 'department', attributes: ['name'] }],
      },
    ],
    order: [
      ['isPrimary', 'DESC'],
      ['createdAt', 'DESC'],
    ],
  });

  return res.render('addresses', {
    title: 'Mis direcciones',
    addresses: addresses.map((address) => address.get({ plain: true })),
  });
};

export const showCreate = async (req, res) =>
  res.render('addressForm', {
    title: 'Nueva dirección',
    mode: 'create',
    cities: await loadCities(),
    values: {},
  });

export const create = async (req, res) => {
  const cities = await loadCities();
  const { error, value } = addressSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });

  const fail = (message) =>
    res.status(400).render('addressForm', {
      title: 'Nueva dirección',
      mode: 'create',
      cities,
      values: req.body,
      error: message,
    });

  if (error) {
    return fail(firstError(error));
  }

  if (!cities.some((city) => city.id === value.cityId)) {
    return fail('La ciudad seleccionada no es válida.');
  }

  const userId = req.currentUser.id;

  await sequelize.transaction(async (transaction) => {
    const total = await UserAddress.count({ where: { userId }, transaction });
    // La primera dirección siempre queda como principal.
    const makePrimary = value.isPrimary || total === 0;

    if (makePrimary) {
      await UserAddress.update(
        { isPrimary: false },
        { where: { userId, isPrimary: true }, transaction }
      );
    }

    await UserAddress.create(
      {
        userId,
        cityId: value.cityId,
        label: value.label,
        line1: value.line1,
        line2: value.line2 || null,
        postalCode: value.postalCode || null,
        isPrimary: makePrimary,
      },
      { transaction }
    );
  });

  return back(res, 'success', 'Dirección guardada.');
};

export const showEdit = async (req, res) => {
  const address = await findOwnAddress(req.params.id, req.currentUser);

  return res.render('addressForm', {
    title: 'Editar dirección',
    mode: 'edit',
    cities: await loadCities(),
    values: address.get({ plain: true }),
  });
};

export const update = async (req, res) => {
  const address = await findOwnAddress(req.params.id, req.currentUser);
  const cities = await loadCities();
  const { error, value } = addressSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });

  const fail = (message) =>
    res.status(400).render('addressForm', {
      title: 'Editar dirección',
      mode: 'edit',
      cities,
      values: { ...address.get({ plain: true }), ...req.body },
      error: message,
    });

  if (error) {
    return fail(firstError(error));
  }

  if (!cities.some((city) => city.id === value.cityId)) {
    return fail('La ciudad seleccionada no es válida.');
  }

  await sequelize.transaction(async (transaction) => {
    // Una dirección principal no se "desmarca" desde su formulario:
    // para cambiar de principal se elige otra.
    const makePrimary = address.isPrimary || value.isPrimary;

    if (makePrimary && !address.isPrimary) {
      await UserAddress.update(
        { isPrimary: false },
        {
          where: {
            userId: address.userId,
            isPrimary: true,
            id: { [Op.ne]: address.id },
          },
          transaction,
        }
      );
    }

    await address.update(
      {
        cityId: value.cityId,
        label: value.label,
        line1: value.line1,
        line2: value.line2 || null,
        postalCode: value.postalCode || null,
        isPrimary: makePrimary,
      },
      { transaction }
    );
  });

  return back(res, 'success', 'Dirección actualizada.');
};

export const setPrimary = async (req, res) => {
  const address = await findOwnAddress(req.params.id, req.currentUser);

  await sequelize.transaction(async (transaction) => {
    await UserAddress.update(
      { isPrimary: false },
      {
        where: {
          userId: address.userId,
          isPrimary: true,
          id: { [Op.ne]: address.id },
        },
        transaction,
      }
    );
    await address.update({ isPrimary: true }, { transaction });
  });

  return back(res, 'success', 'Dirección principal actualizada.');
};

export const remove = async (req, res) => {
  const address = await findOwnAddress(req.params.id, req.currentUser);

  await sequelize.transaction(async (transaction) => {
    const wasPrimary = address.isPrimary;
    await address.destroy({ transaction });

    // Si se borra la principal, la dirección más reciente pasa a serlo.
    if (wasPrimary) {
      const next = await UserAddress.findOne({
        where: { userId: address.userId },
        order: [['createdAt', 'DESC']],
        transaction,
      });

      if (next) {
        await next.update({ isPrimary: true }, { transaction });
      }
    }
  });

  return back(res, 'success', 'Dirección eliminada.');
};
