/**
 * PAGES/PUBLIC/BLOGPOSTPAGE.JSX — Singolo articolo blog
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * STRUTTURA:
 * - Reading progress bar in cima (si riempie mentre scrolli)
 * - Cover image grande (se presente)
 * - Header: titolo + meta (data, read time, views, autore)
 * - Tags
 * - Body markdown renderizzato (react-markdown)
 * - Footer: CTA "torna al blog" + share opzionale
 *
 * MARKDOWN:
 * Usiamo react-markdown per parsare il `content` MD del post in HTML sicuro
 * (escapa HTML pericoloso, no script injection). Personalizziamo i componenti
 * per usare i nostri stili (codice, link, blockquote).
 *
 * READING PROGRESS:
 * Una sottile barra in alto si riempie 0% → 100% mentre l'utente scrolla
 * dall'inizio alla fine del post. Feedback visivo gradevole, non invasivo.
 */

import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { motion, useScroll, useSpring } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import blogApi from '../../api/blogApi';
import Loader from '../../components/common/Loader';
import { formatLongDate } from '../../utils/formatters';
import './BlogPostPage.css';

const BlogPostPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  // Reading progress: useScroll dà progress 0-1, useSpring lo smussa
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setPost(null);

    blogApi
      .getBySlug(slug)
      .then((data) => !cancelled && setPost(data))
      .catch((err) => !cancelled && setError(err))
      .finally(() => !cancelled && setLoading(false));

    return () => { cancelled = true; };
  }, [slug]);

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: post.title,
          text: post.excerpt,
          url,
        });
      } catch {
        // Utente ha annullato, ok
      }
    } else {
      // Fallback: copia URL
      try {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {
        // permesso negato, ignoriamo
      }
    }
  };

  if (loading) return <Loader fullScreen message="Caricamento articolo..." />;

  // 404
  if (error?.status === 404 || (!loading && !post)) {
    return (
      <div className="blogpost-not-found">
        <div className="container-narrow">
          <i className="fas fa-feather"></i>
          <h1>Articolo non trovato</h1>
          <p>L'articolo che cerchi non esiste o non è ancora stato pubblicato.</p>
          <Link to="/blog" className="btn-hero btn-hero-primary">
            <i className="fas fa-arrow-left"></i> Vai al blog
          </Link>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="blogpost-not-found">
        <div className="container-narrow">
          <i className="fas fa-triangle-exclamation"></i>
          <h1>Errore caricamento</h1>
          <p>{error.message || 'Si è verificato un errore.'}</p>
          <button onClick={() => navigate(0)} className="btn-hero btn-hero-primary">
            <i className="fas fa-rotate-right"></i> Ricarica
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Progress bar in cima */}
      <motion.div className="reading-progress" style={{ scaleX }} />

      <motion.article
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4 }}
        className="blogpost-page"
      >
        {/* Breadcrumb */}
        <div className="container-narrow">
          <nav className="blogpost-breadcrumb" aria-label="Breadcrumb">
            <Link to="/"><i className="fas fa-home"></i> Home</Link>
            <i className="fas fa-chevron-right breadcrumb-sep"></i>
            <Link to="/blog">Blog</Link>
            <i className="fas fa-chevron-right breadcrumb-sep"></i>
            <span className="breadcrumb-current">{post.title}</span>
          </nav>
        </div>

        {/* Header */}
        <header className="blogpost-header">
          <div className="container-narrow">
            {/* Tags in cima */}
            {post.tags?.length > 0 && (
              <div className="blogpost-tags">
                {post.tags.map((tag) => (
                  <span key={tag} className="blogpost-tag">#{tag}</span>
                ))}
              </div>
            )}

            <motion.h1
              className="blogpost-title"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              {post.title}
            </motion.h1>

            {post.excerpt && (
              <motion.p
                className="blogpost-excerpt"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                {post.excerpt}
              </motion.p>
            )}

            {/* Meta riga */}
            <div className="blogpost-meta">
              {post.author?.name && (
                <span className="blogpost-meta-item">
                  <i className="fas fa-user"></i>
                  {post.author.name}
                </span>
              )}
              <span className="blogpost-meta-item">
                <i className="fas fa-calendar"></i>
                {formatLongDate(post.publishedAt || post.createdAt)}
              </span>
              <span className="blogpost-meta-item">
                <i className="fas fa-clock"></i>
                {post.readTime || 1} min di lettura
              </span>
              {post.views !== undefined && (
                <span className="blogpost-meta-item">
                  <i className="fas fa-eye"></i>
                  {post.views} visualizzazioni
                </span>
              )}

              {/* Bottone share */}
              <button
                onClick={handleShare}
                className="blogpost-share-btn"
                aria-label="Condividi articolo"
              >
                <i className={copied ? 'fas fa-check' : 'fas fa-share-nodes'}></i>
                {copied ? 'Copiato!' : 'Condividi'}
              </button>
            </div>
          </div>
        </header>

        {/* Cover image */}
        {post.coverImage?.url && (
          <motion.div
            className="container-app blogpost-cover-wrap"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <div className="blogpost-cover">
              <img src={post.coverImage.url} alt={post.title} />
            </div>
          </motion.div>
        )}

        {/* Body markdown */}
        <div className="container-narrow blogpost-body">
          <ReactMarkdown
            // Personalizziamo come react-markdown renderizza alcuni elementi
            components={{
              // Link esterni in nuova tab
              a: ({ href, children }) => {
                const isExternal = href?.startsWith('http');
                return isExternal ? (
                  <a href={href} target="_blank" rel="noopener noreferrer">
                    {children} <i className="fas fa-arrow-up-right-from-square fa-xs"></i>
                  </a>
                ) : (
                  <Link to={href}>{children}</Link>
                );
              },
              // Code: riconosci se inline o block
              code: ({ inline, children, ...props }) => (
                inline ? (
                  <code {...props}>{children}</code>
                ) : (
                  <code className="codeblock" {...props}>{children}</code>
                )
              ),
              // Pre wrapper
              pre: ({ children }) => <pre className="codeblock-pre">{children}</pre>,
              // Image responsive
              img: ({ src, alt }) => (
                <img src={src} alt={alt || ''} loading="lazy" className="blogpost-md-image" />
              ),
              // Blockquote
              blockquote: ({ children }) => (
                <blockquote className="blogpost-md-quote">{children}</blockquote>
              ),
            }}
          >
            {post.content || ''}
          </ReactMarkdown>
        </div>

        {/* Footer CTA */}
        <div className="container-narrow blogpost-footer">
          <div className="blogpost-footer-divider"></div>
          <div className="blogpost-footer-actions">
            <Link to="/blog" className="btn-hero btn-hero-ghost">
              <i className="fas fa-arrow-left"></i>
              Tutti gli articoli
            </Link>
            <Link to="/#contact" className="btn-hero btn-hero-primary">
              <i className="fas fa-envelope"></i>
              Scrivimi cosa ne pensi
            </Link>
          </div>
        </div>
      </motion.article>
    </>
  );
};

export default BlogPostPage;
