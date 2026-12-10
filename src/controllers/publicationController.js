import { Op } from 'sequelize';
import {
  Category,
  Comment,
  Favorite,
  Like,
  Publication,
  Rating,
  Tag,
  User,
} from '../db/models/index.js';
import {
  firstError,
  publicationSchema,
  REPORT_REASON_LABELS,
  REPORT_REASONS,
} from '../schemas/index.js';
import { httpError } from '../utils/httpError.js';
import {
  deleteStoredImage,
  deleteUploadedFile,
} from '../middlewares/upload.js';
import { sequelize } from '../libraries/DBConnection.js';
import {
  buildPagination,
  pageUrl,
  parsePagination,
} from '../utils/pagination.js';
import { buildPublicationSearchWhere } from '../utils/search.js';

export const publicationSummaryInclude = [
  {
    model: User,
    as: 'author',
    attributes: ['id', 'firstName', 'lastName', 'username'],
  },
  {
    model: Category,
    as: 'category',
    attributes: ['id', 'name', 'slug'],
  },
  {
    model: Tag,
    as: 'tags',
    attributes: ['id', 'name', 'slug'],
    through: { attributes: [] },
  },
  {
    model: Like,
    as: 'likes',
    attributes: ['id', 'userId'],
  },
  {
    model: Rating,
    as: 'ratings',
    attributes: ['id', 'userId', 'score'],
  },
  {
    model: Comment,
    as: 'comments',
    attributes: ['id'],
    where: { isHidden: false },
    required: false,
  },
];

const publicationDetailInclude = [
  ...publicationSummaryInclude.filter((include) => include.as !== 'comments'),
  {
    model: Comment,
    as: 'comments',
    where: { isHidden: false },
    separate: true,
    order: [['createdAt', 'DESC']],
    include: [
      {
        model: User,
        as: 'author',
        attributes: ['id', 'firstName', 'lastName', 'username'],
      },
    ],
  },
];

export const toPublicationCard = (
  publication,
  currentUser,
  favoriteIds = new Set()
) => {
  const data = publication.get ? publication.get({ plain: true }) : publication;
  const likes = data.likes || [];
  const ratings = data.ratings || [];
  const comments = data.comments || [];
  const totalScore = ratings.reduce((sum, rating) => sum + rating.score, 0);

  return {
    ...data,
    likeCount: likes.length,
    ratingCount: ratings.length,
    ratingAverage: ratings.length
      ? Number((totalScore / ratings.length).toFixed(1))
      : 0,
    commentCount: comments.length,
    likedByCurrentUser: currentUser
      ? likes.some((like) => like.userId === currentUser.id)
      : false,
    favoritedByCurrentUser: currentUser ? favoriteIds.has(data.id) : false,
    currentUserRating: currentUser
      ? ratings.find((rating) => rating.userId === currentUser.id)?.score || null
      : null,
  };
};

export const toPublicationCards = async (publications, currentUser) => {
  const favoriteIds = new Set();

  if (currentUser && publications.length) {
    const favorites = await Favorite.findAll({
      where: {
        userId: currentUser.id,
        publicationId: publications.map((publication) => publication.id),
      },
      attributes: ['publicationId'],
    });

    favorites.forEach((favorite) => favoriteIds.add(favorite.publicationId));
  }

  return publications.map((publication) =>
    toPublicationCard(publication, currentUser, favoriteIds)
  );
};

const loadCategories = () =>
  Category.findAll({ order: [['name', 'ASC']] });

const loadTags = () => Tag.findAll({ order: [['name', 'ASC']] });

const findPublication = async (id) => {
  const publication = await Publication.findOne({
    where: { id, isHidden: false },
  });

  if (!publication) {
    throw httpError(404, 'Publicación no encontrada.');
  }

  return publication;
};

const assertOwner = (publication, user) => {
  if (publication.userId !== user.id) {
    throw httpError(403, 'No tienes permiso para modificar esta publicación.');
  }
};

const FEED_ORDER = [
  ['createdAt', 'DESC'],
  ['id', 'DESC'],
];

const combineWhere = (...clauses) => {
  const valid = clauses.filter(Boolean);
  if (valid.length <= 1) {
    return valid[0] || {};
  }
  return { [Op.and]: valid };
};

// Trae una página de publicaciones. Primero se pagina solo por id (consulta
// barata que usa el índice de created_at) y luego se cargan las relaciones
// únicamente de esas filas, para que limit/offset no se rompan con los joins.
// Si la página pedida queda fuera de rango se devuelve redirectTo apuntando a
// la última página, en vez de fallar o mostrar una lista confusa.
const fetchPublicationPage = async ({ req, where }) => {
  const requested = parsePagination(req.query);
  const total = await Publication.count({ where });
  const pagination = buildPagination({ ...requested, total });

  const buildUrl = (page) =>
    pageUrl(req.path, req.query, page, requested.limit);

  if (requested.page > pagination.totalPages) {
    return { redirectTo: buildUrl(pagination.totalPages) };
  }

  const rows = await Publication.findAll({
    attributes: ['id'],
    where,
    order: FEED_ORDER,
    limit: requested.limit,
    offset: requested.offset,
  });
  const ids = rows.map((row) => row.id);

  const publications = ids.length
    ? await Publication.findAll({
        where: { id: ids },
        include: publicationSummaryInclude,
      })
    : [];

  const byId = new Map(publications.map((item) => [item.id, item]));
  const ordered = ids.map((id) => byId.get(id)).filter(Boolean);

  return {
    publications: await toPublicationCards(ordered, req.currentUser),
    pagination,
    pageUrl: buildUrl,
  };
};

export const listFeed = async (req, res) => {
  const { query: searchQuery, condition: searchCondition } =
    buildPublicationSearchWhere(req.query.q);

  const categorySlug =
    typeof req.query.category === 'string' ? req.query.category.trim() : '';

  const [categories, selectedCategory] = await Promise.all([
    loadCategories(),
    categorySlug
      ? Category.findOne({ where: { slug: categorySlug } })
      : Promise.resolve(null),
  ]);

  if (categorySlug && !selectedCategory) {
    throw httpError(404, 'Categoría no encontrada.');
  }

  const result = await fetchPublicationPage({
    req,
    where: combineWhere(
      {
        isHidden: false,
        ...(selectedCategory ? { categoryId: selectedCategory.id } : {}),
      },
      searchCondition
    ),
  });

  if (result.redirectTo) {
    return res.redirect(result.redirectTo);
  }

  return res.render('feed', {
    title: searchQuery ? `Búsqueda: ${searchQuery}` : 'Inicio',
    categories,
    selectedCategory,
    searchQuery,
    ...result,
  });
};

export const listByCategory = async (req, res) => {
  const category = await Category.findOne({ where: { slug: req.params.slug } });

  if (!category) {
    throw httpError(404, 'Categoría no encontrada.');
  }

  const { query: searchQuery, condition: searchCondition } =
    buildPublicationSearchWhere(req.query.q);

  const result = await fetchPublicationPage({
    req,
    where: combineWhere(
      { categoryId: category.id, isHidden: false },
      searchCondition
    ),
  });

  if (result.redirectTo) {
    return res.redirect(result.redirectTo);
  }

  return res.render('categoryFeed', {
    title: category.name,
    category,
    searchQuery,
    ...result,
  });
};

export const listByTag = async (req, res) => {
  const tag = await Tag.findOne({ where: { slug: req.params.slug } });

  if (!tag) {
    throw httpError(404, 'Etiqueta no encontrada.');
  }

  const categorySlug = req.query.category;
  const category = categorySlug
    ? await Category.findOne({ where: { slug: categorySlug } })
    : null;

  if (categorySlug && !category) {
    throw httpError(404, 'Categoría no encontrada.');
  }

  const { query: searchQuery, condition: searchCondition } =
    buildPublicationSearchWhere(req.query.q);

  const result = await fetchPublicationPage({
    req,
    where: combineWhere(
      {
        isHidden: false,
        ...(category ? { categoryId: category.id } : {}),
        id: {
          [Op.in]: sequelize.literal(
            `(SELECT publication_id FROM publication_tags WHERE tag_id = ${Number(tag.id)})`
          ),
        },
      },
      searchCondition
    ),
  });

  if (result.redirectTo) {
    return res.redirect(result.redirectTo);
  }

  return res.render('tagFeed', {
    title: `#${tag.name}`,
    tag,
    searchQuery,
    ...result,
  });
};

export const listFavorites = async (req, res) => {
  const favorites = await Favorite.findAll({
    where: { userId: req.currentUser.id },
    attributes: ['publicationId'],
    order: [['createdAt', 'DESC']],
  });

  const favoriteIds = new Set(
    favorites.map((favorite) => favorite.publicationId)
  );

  const publications = favoriteIds.size
    ? await Publication.findAll({
        where: { id: [...favoriteIds], isHidden: false },
        include: publicationSummaryInclude,
      })
    : [];

  const publicationsById = new Map(
    publications.map((publication) => [publication.id, publication])
  );

  const ordered = favorites
    .map((favorite) => publicationsById.get(favorite.publicationId))
    .filter(Boolean);

  return res.render('favorites', {
    title: 'Mis favoritos',
    publications: ordered.map((publication) =>
      toPublicationCard(publication, req.currentUser, favoriteIds)
    ),
  });
};

export const showCreate = async (req, res) => {
  const [categories, tags] = await Promise.all([
    loadCategories(),
    loadTags(),
  ]);

  return res.render('publicationForm', {
    title: 'Nueva publicación',
    mode: 'create',
    categories,
    tags,
    values: { type: 'dish', tagIds: [] },
  });
};

export const create = async (req, res) => {
  const [categories, tags] = await Promise.all([
    loadCategories(),
    loadTags(),
  ]);
  const { error, value } = publicationSchema.validate(req.body, {
    abortEarly: false,
  });

  const renderWithError = (message, status = 400) => {
    deleteUploadedFile(req.file);
    return res.status(status).render('publicationForm', {
      title: 'Nueva publicación',
      mode: 'create',
      categories,
      tags,
      values: req.body,
      error: message,
    });
  };

  if (error) {
    return renderWithError(firstError(error));
  }

  if (!categories.some((category) => category.id === value.categoryId)) {
    return renderWithError('La categoría seleccionada no es válida.');
  }

  const tagIds = value.tagIds;
  if (tagIds.length > 0) {
    const foundTags = await Tag.count({ where: { id: tagIds } });
    if (foundTags !== tagIds.length) {
      return renderWithError('Alguna de las etiquetas seleccionadas no es válida.');
    }
  }

  const transaction = await sequelize.transaction();
  try {
    const publication = await Publication.create(
      {
        userId: req.currentUser.id,
        categoryId: value.categoryId,
        type: value.type,
        title: value.title,
        description: value.description,
        imageUrl: req.file ? `/uploads/${req.file.filename}` : null,
        ingredients: value.type === 'recipe' ? value.ingredients : null,
        instructions: value.type === 'recipe' ? value.instructions : null,
      },
      { transaction }
    );

    await publication.setTags(tagIds, { transaction });
    await transaction.commit();

    return res.redirect(
      `/publications/${publication.id}?success=${encodeURIComponent('Publicación creada.')}`
    );
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
};

export const showDetail = async (req, res) => {
  const publication = await Publication.findOne({
    where: { id: req.params.id, isHidden: false },
    include: publicationDetailInclude,
  });

  if (!publication) {
    throw httpError(404, 'Publicación no encontrada.');
  }

  const [card] = await toPublicationCards([publication], req.currentUser);

  return res.render('publicationDetail', {
    title: card.title,
    publication: card,
    reportReasons: REPORT_REASONS,
    reportReasonLabels: REPORT_REASON_LABELS,
  });
};

export const showEdit = async (req, res) => {
  const publication = await findPublication(req.params.id);
  assertOwner(publication, req.currentUser);

  const [categories, tags, currentTags] = await Promise.all([
    loadCategories(),
    loadTags(),
    publication.getTags({ attributes: ['id'] }),
  ]);

  return res.render('publicationForm', {
    title: 'Editar publicación',
    mode: 'edit',
    categories,
    tags,
    values: {
      ...publication.get({ plain: true }),
      tagIds: currentTags.map((tag) => tag.id),
    },
  });
};

export const update = async (req, res) => {
  const publication = await findPublication(req.params.id);
  assertOwner(publication, req.currentUser);

  const [categories, tags] = await Promise.all([
    loadCategories(),
    loadTags(),
  ]);
  const { error, value } = publicationSchema.validate(req.body, {
    abortEarly: false,
  });

  const renderWithError = (message, status = 400) => {
    deleteUploadedFile(req.file);
    return res.status(status).render('publicationForm', {
      title: 'Editar publicación',
      mode: 'edit',
      categories,
      tags,
      values: { ...publication.get({ plain: true }), ...req.body },
      error: message,
    });
  };

  if (error) {
    return renderWithError(firstError(error));
  }

  if (!categories.some((category) => category.id === value.categoryId)) {
    return renderWithError('La categoría seleccionada no es válida.');
  }
  const tagIds = value.tagIds;
  if (tagIds.length > 0) {
    const foundTags = await Tag.count({ where: { id: tagIds } });
    if (foundTags !== tagIds.length) {
      return renderWithError('Alguna de las etiquetas seleccionadas no es válida.');
    }
  }

  const previousImage = publication.imageUrl;

  const transaction = await sequelize.transaction();

  try {
    await publication.update(
      {
        categoryId: value.categoryId,
        type: value.type,
        title: value.title,
        description: value.description,
        imageUrl: req.file ? `/uploads/${req.file.filename}` : previousImage,
        ingredients: value.type === 'recipe' ? value.ingredients : null,
        instructions: value.type === 'recipe' ? value.instructions : null,
      },
      { transaction }
    );
    await publication.setTags(tagIds, { transaction });
    await transaction.commit();
  } catch (err) {
    await transaction.rollback();
    throw err;
  }

  if (req.file && previousImage) {
    deleteStoredImage(previousImage);
  }

  return res.redirect(
    `/publications/${publication.id}?success=${encodeURIComponent('Publicación actualizada.')}`
  );
};

export const remove = async (req, res) => {
  const publication = await findPublication(req.params.id);
  assertOwner(publication, req.currentUser);

  deleteStoredImage(publication.imageUrl);
  await publication.destroy();

  return res.redirect(
    `/?success=${encodeURIComponent('Publicación eliminada.')}`
  );
};
