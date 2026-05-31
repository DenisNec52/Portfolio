/**
 * PAGES/PUBLIC/BLOGPAGE.JSX — Lista completa articoli blog
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * STRUTTURA:
 * - Header con titolo sezione + descrizione
 * - Filtro tag (calcolato dai tag presenti negli articoli)
 * - Grid di BlogCard
 * - Paginazione (basata sulla risposta del backend con count/total/page/pages)
 *
 * FILTRO TAG:
 * - Estrae tutti i tag UNICI dai post caricati
 * - Click su un tag → re-fetch con ?tag=xxx
 * - "Tutti" rimuove il filtro
 *
 * STATI:
 * - loading iniziale: skeleton
 * - empty: stato "nessun articolo"
 * - paginazione: prev/next + numeri pagina
 */

import { useEffect, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import blogApi from '../../api/blogApi';
import BlogCard from '../../components/public/BlogCard';
import './BlogPage.css';

const BlogPage = () => {
  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTag, setActiveTag] = useState(null);
  const [page, setPage] = useState(1);

  // Lista globale tag (calcolata dai post). Manteniamo una lista che cresce
  // mentre paginiamo (i tag sono fissi, ma se sono troppi rimangono sempre validi).
  const [allTags, setAllTags] = useState([]);

  // Fetch ogni volta che cambia tag o pagina
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    const params = { page, limit: 9 };
    if (activeTag) params.tag = activeTag;

    blogApi
      .getPublic(params)
      .then((res) => {
        if (cancelled) return;
        setPosts(res.data || []);
        setPagination(res.pagination);

        // Aggiorna lista tag globale (set per evitare duplicati)
        setAllTags((prev) => {
          const next = new Set(prev);
          res.data?.forEach((p) => p.tags?.forEach((t) => next.add(t)));
          return Array.from(next).sort();
        });
      })
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));

    return () => { cancelled = true; };
  }, [activeTag, page]);

  // Quando cambia tag, reset alla pagina 1
  const handleTagClick = (tag) => {
    if (tag === activeTag) {
      setActiveTag(null);
    } else {
      setActiveTag(tag);
    }
    setPage(1);
    window.scrollTo({ top: 200, behavior: 'smooth' });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="blog-page"
    >
      {/* Header */}
      <div className="blog-page-header">
        <div className="container-app">
          <span className="section-eyebrow">Blog</span>
          <h1 className="blog-page-title">Pensieri, codice, ferro</h1>
          <p className="blog-page-subtitle">
            Riflessioni, tutorial, appunti tecnici e altro. Scrivere mi aiuta
            a pensare meglio.
          </p>
        </div>
      </div>

      <div className="container-app">
        {/* Filtro tag */}
        {allTags.length > 0 && (
          <div className="blog-tags-filter">
            <button
              onClick={() => handleTagClick(null)}
              className={`blog-tag-btn ${activeTag === null ? 'active' : ''}`}
            >
              <i className="fas fa-list"></i>
              Tutti
            </button>
            {allTags.map((tag) => (
              <button
                key={tag}
                onClick={() => handleTagClick(tag)}
                className={`blog-tag-btn ${activeTag === tag ? 'active' : ''}`}
              >
                #{tag}
              </button>
            ))}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="blog-page-grid">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="skeleton" style={{ aspectRatio: '4/5', borderRadius: 16 }}></div>
            ))}
          </div>
        )}

        {/* Errore */}
        {error && !loading && (
          <div className="blog-error">
            <i className="fas fa-triangle-exclamation"></i> {error}
          </div>
        )}

        {/* Empty */}
        {!loading && !error && posts.length === 0 && (
          <div className="blog-page-empty">
            <i className="fas fa-feather"></i>
            <h2>{activeTag ? `Nessun articolo con #${activeTag}` : 'Nessun articolo ancora'}</h2>
            <p>
              {activeTag
                ? 'Prova un altro tag o torna a tutti gli articoli.'
                : 'Sto scrivendo i miei primi pensieri. Torna presto!'}
            </p>
            {activeTag && (
              <button onClick={() => setActiveTag(null)} className="btn-show-more">
                Vedi tutti gli articoli
              </button>
            )}
          </div>
        )}

        {/* Posts */}
        {!loading && posts.length > 0 && (
          <>
            <div className="blog-page-grid">
              {posts.map((post, idx) => (
                <BlogCard key={post._id} post={post} delay={idx * 0.05} />
              ))}
            </div>

            {/* Paginazione */}
            {pagination.pages > 1 && (
              <div className="blog-pagination">
                <button
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page === 1}
                  className="pagination-btn"
                  aria-label="Pagina precedente"
                >
                  <i className="fas fa-chevron-left"></i>
                  Precedente
                </button>

                <div className="pagination-numbers">
                  {/* Mostra pagina 1 sempre */}
                  {page > 2 && (
                    <>
                      <button onClick={() => setPage(1)} className="pagination-num">1</button>
                      {page > 3 && <span className="pagination-ellipsis">...</span>}
                    </>
                  )}
                  {/* Pagina precedente */}
                  {page > 1 && (
                    <button onClick={() => setPage(page - 1)} className="pagination-num">
                      {page - 1}
                    </button>
                  )}
                  {/* Pagina corrente */}
                  <button className="pagination-num active" disabled>
                    {page}
                  </button>
                  {/* Pagina successiva */}
                  {page < pagination.pages && (
                    <button onClick={() => setPage(page + 1)} className="pagination-num">
                      {page + 1}
                    </button>
                  )}
                  {/* Ultima */}
                  {page < pagination.pages - 1 && (
                    <>
                      {page < pagination.pages - 2 && <span className="pagination-ellipsis">...</span>}
                      <button onClick={() => setPage(pagination.pages)} className="pagination-num">
                        {pagination.pages}
                      </button>
                    </>
                  )}
                </div>

                <button
                  onClick={() => setPage(Math.min(pagination.pages, page + 1))}
                  disabled={page === pagination.pages}
                  className="pagination-btn"
                  aria-label="Pagina successiva"
                >
                  Successiva
                  <i className="fas fa-chevron-right"></i>
                </button>
              </div>
            )}

            {/* Riepilogo paginazione */}
            <p className="blog-pagination-info">
              Pagina {page} di {pagination.pages} · {pagination.total}{' '}
              {pagination.total === 1 ? 'articolo' : 'articoli'} totali
            </p>
          </>
        )}
      </div>
    </motion.div>
  );
};

export default BlogPage;
