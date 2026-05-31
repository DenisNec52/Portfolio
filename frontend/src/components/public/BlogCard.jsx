/**
 * COMPONENTS/PUBLIC/BLOGCARD.JSX — Card singolo articolo blog (preview)
 */

import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { formatLongDate, truncate } from '../../utils/formatters';
import './BlogCard.css';

const BlogCard = ({ post, delay = 0 }) => {
  if (!post) return null;

  return (
    <motion.article
      className="blog-card"
      initial={{ opacity: 0, y: 25 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
    >
      <Link
        to={`/blog/${post.slug}`}
        className="blog-card-link"
        onClick={() => window.__trackEvent?.('click', { target: 'blog-card', slug: post.slug })}
      >
        {/* Cover */}
        {post.coverImage?.url ? (
          <div className="blog-card-cover">
            <img src={post.coverImage.url} alt={post.title} loading="lazy" />
          </div>
        ) : (
          <div className="blog-card-cover blog-card-cover-placeholder">
            <i className="fas fa-feather"></i>
          </div>
        )}

        <div className="blog-card-body">
          {/* Tags */}
          {post.tags?.length > 0 && (
            <div className="blog-card-tags">
              {post.tags.slice(0, 3).map((tag) => (
                <span key={tag} className="blog-card-tag">{tag}</span>
              ))}
            </div>
          )}

          <h3 className="blog-card-title">{post.title}</h3>

          {post.excerpt && (
            <p className="blog-card-excerpt">{truncate(post.excerpt, 140)}</p>
          )}

          {/* Meta */}
          <div className="blog-card-meta">
            <span className="blog-card-meta-item">
              <i className="fas fa-calendar"></i>
              {formatLongDate(post.publishedAt || post.createdAt)}
            </span>
            <span className="blog-card-meta-item">
              <i className="fas fa-clock"></i>
              {post.readTime || 1} min
            </span>
            {post.views !== undefined && (
              <span className="blog-card-meta-item">
                <i className="fas fa-eye"></i>
                {post.views}
              </span>
            )}
          </div>
        </div>
      </Link>
    </motion.article>
  );
};

export default BlogCard;
