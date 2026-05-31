/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * CONTROLLERS/BLOGCONTROLLER.JS — CRUD blog post
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * Differenze rispetto a Project:
 *   - increment views ad ogni GET pubblico (tracciato nel model.views)
 *   - autore popolato via .populate('author', 'name')
 *   - filtro per tag
 */

const BlogPost = require('../models/BlogPost');
const asyncHandler = require('../utils/asyncHandler');
const { deleteImage } = require('../services/imageService');

const ALLOWED_FIELDS = ['title', 'excerpt', 'content', 'coverImage', 'tags', 'status'];

const pickFields = (body) => {
  const data = {};
  for (const k of ALLOWED_FIELDS) if (body[k] !== undefined) data[k] = body[k];
  return data;
};

/**
 * @desc    Lista articoli pubblicati
 * @route   GET /api/blog
 * @access  Public
 */
const getPosts = asyncHandler(async (req, res) => {
  const filter = { status: 'published' };
  if (req.query.tag) filter.tags = req.query.tag;

  const limit = Math.min(parseInt(req.query.limit, 10) || 10, 50);
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);

  const [posts, total] = await Promise.all([
    BlogPost.find(filter)
      .sort({ publishedAt: -1 })
      .limit(limit)
      .skip((page - 1) * limit)
      .populate('author', 'name')
      .select('-content'),
    BlogPost.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: posts,
    pagination: {
      total,
      page,
      pages: Math.ceil(total / limit),
      limit,
    },
  });
});

/**
 * @desc    Dettaglio articolo per slug + incrementa views
 * @route   GET /api/blog/:slug
 * @access  Public
 */
const getPostBySlug = asyncHandler(async (req, res) => {
  const post = await BlogPost.findOneAndUpdate(
    { slug: req.params.slug, status: 'published' },
    { $inc: { views: 1 } },
    { new: true }
  ).populate('author', 'name');

  if (!post) {
    res.status(404);
    throw new Error('Articolo non trovato');
  }

  res.json({ success: true, data: post });
});

/**
 * @desc    Lista TUTTI i post (anche draft)
 * @route   GET /api/blog/admin/all
 * @access  Private (admin)
 */
const getAllPostsAdmin = asyncHandler(async (req, res) => {
  const posts = await BlogPost.find()
    .sort({ createdAt: -1 })
    .select('-content')
    .populate('author', 'name');
  res.json({ success: true, data: posts });
});

const createPost = asyncHandler(async (req, res) => {
  const data = pickFields(req.body);
  data.author = req.user._id;

  const post = await BlogPost.create(data);
  res.status(201).json({ success: true, data: post });
});

const updatePost = asyncHandler(async (req, res) => {
  const post = await BlogPost.findById(req.params.id);
  if (!post) {
    res.status(404);
    throw new Error('Articolo non trovato');
  }

  const newCover = req.body.coverImage;
  if (newCover && post.coverImage?.publicId && newCover.publicId !== post.coverImage.publicId) {
    deleteImage(post.coverImage.publicId).catch(() => {});
  }

  Object.assign(post, pickFields(req.body));
  await post.save();

  res.json({ success: true, data: post });
});

const deletePost = asyncHandler(async (req, res) => {
  const post = await BlogPost.findById(req.params.id);
  if (!post) {
    res.status(404);
    throw new Error('Articolo non trovato');
  }
  if (post.coverImage?.publicId) {
    deleteImage(post.coverImage.publicId).catch(() => {});
  }
  await post.deleteOne();
  res.json({ success: true, message: 'Articolo eliminato' });
});

module.exports = {
  getPosts,
  getPostBySlug,
  getAllPostsAdmin,
  createPost,
  updatePost,
  deletePost,
};
