/**
 * COMPONENTS/PUBLIC/BLOGLIST.JSX — Anteprima ultimi post (per homepage)
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * Mostra gli ultimi 3 post pubblicati. Se non ci sono post, mostra uno stato
 * "non ancora articoli" senza nascondere la sezione (la sezione resta visibile
 * per dare contesto, ma il messaggio è chiaro).
 *
 * Cliccando "Vedi tutti" porta a /blog (pagina lista completa, costruita in 3C).
 */

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import blogApi from '../../api/blogApi';
import AnimatedSection from '../common/AnimatedSection';
import BlogCard from './BlogCard';
import './BlogList.css';

const BlogList = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    blogApi
      .getPublic({ limit: 3 })
      .then((response) => {
        setPosts(response.data || []);
        setTotal(response.pagination?.total || 0);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AnimatedSection id="blog" className="section blog-section">
      <div className="container-app">
        <span className="section-eyebrow">06 — Blog</span>
        <h2 className="section-title">Ultimi articoli</h2>
        <p className="section-subtitle">
          Riflessioni, tutorial e appunti dal mondo del codice e dell'industria.
        </p>

        {loading && (
          <div className="blog-loading">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="skeleton" style={{ aspectRatio: '4/5', borderRadius: 16 }}></div>
            ))}
          </div>
        )}

        {error && (
          <div className="blog-error">
            <i className="fas fa-triangle-exclamation"></i> {error}
          </div>
        )}

        {!loading && !error && posts.length === 0 && (
          <div className="blog-empty">
            <i className="fas fa-feather"></i>
            <p>Nessun articolo pubblicato ancora.</p>
            <small>Sto scrivendo i miei primi pensieri. Torna presto!</small>
          </div>
        )}

        {!loading && posts.length > 0 && (
          <>
            <div className="blog-grid">
              {posts.map((post, idx) => (
                <BlogCard key={post._id} post={post} delay={idx * 0.08} />
              ))}
            </div>

            {/* Link a tutti gli articoli */}
            {total > 3 && (
              <div className="blog-show-all">
                <Link to="/blog" className="btn-show-more">
                  Vedi tutti gli articoli ({total})
                  <i className="fas fa-arrow-right"></i>
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    </AnimatedSection>
  );
};

export default BlogList;
