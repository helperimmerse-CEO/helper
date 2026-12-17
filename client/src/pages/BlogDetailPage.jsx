import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, User, ArrowRight, Tag } from 'lucide-react';
import api, { getPublicFileUrl } from '../services/api';
import SeoMeta from '../components/SeoMeta';

function renderInlineBold(text) {
  const parts = String(text).split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

function EditorialBody({ content }) {
  const lines = String(content || '').split('\n');
  const blocks = [];
  let bulletBuffer = [];

  const flushBullets = (keyPrefix) => {
    if (bulletBuffer.length) {
      blocks.push(
        <ul key={`${keyPrefix}-ul`} className="space-y-2.5 pl-6 list-disc text-slate-700 text-[17px] leading-relaxed">
          {bulletBuffer.map((item, i) => (
            <li key={i}>{renderInlineBold(item)}</li>
          ))}
        </ul>
      );
      bulletBuffer = [];
    }
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushBullets(`b-${idx}`);
      return;
    }
    if (line.startsWith('- ') || line.startsWith('• ')) {
      bulletBuffer.push(line.slice(2).trim());
      return;
    }
    flushBullets(`b-${idx}`);
    if (line.startsWith('### ')) {
      blocks.push(
        <h3 key={idx} className="font-display text-xl sm:text-2xl font-bold text-slate-900 pt-4">
          {line.slice(4)}
        </h3>
      );
    } else if (line.startsWith('## ')) {
      blocks.push(
        <h2 key={idx} className="font-display text-2xl sm:text-3xl font-bold text-slate-900 pt-6">
          {line.slice(3)}
        </h2>
      );
    } else if (line.startsWith('> ')) {
      blocks.push(
        <blockquote
          key={idx}
          className="border-l-4 border-brand-600 bg-brand-50/70 rounded-r-xl px-5 py-4 italic text-slate-800 text-[17px] leading-relaxed"
        >
          {renderInlineBold(line.slice(2))}
        </blockquote>
      );
    } else {
      blocks.push(
        <p key={idx} className="text-slate-700 text-[17px] sm:text-[18px] leading-[1.8]">
          {renderInlineBold(line)}
        </p>
      );
    }
  });
  flushBullets('end');

  return <div className="space-y-5">{blocks}</div>;
}

export default function BlogDetailPage() {
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setLoading(true);
    setNotFound(false);
    api
      .get(`/public/blogs/${slug}`)
      .then((res) => {
        setBlog(res.data.blog);
        setRelated(res.data.relatedPosts || []);
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return <div className="min-h-screen bg-white flex items-center justify-center text-sm text-slate-500">Loading article...</div>;
  }

  if (notFound || !blog) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-slate-900">Article Not Found</h1>
        <Link to="/blog" className="px-5 py-2.5 rounded-xl bg-brand-700 text-white text-sm font-semibold">
          Browse All HelperImmerse Articles
        </Link>
      </div>
    );
  }

  const coverSrc = blog.coverImageFileId ? getPublicFileUrl(blog.coverImageFileId) : blog.coverImageUrl;

  return (
    <article className="bg-white min-h-screen">
      <SeoMeta
        title={`${blog.title} | HelperImmerse`}
        description={blog.metaDescription}
        canonicalPath={`/blog/${blog.slug}`}
        ogType="article"
        schema={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: blog.heading,
          description: blog.metaDescription,
          author: { '@type': 'Person', name: blog.authorName || 'Laxmi Sharma' },
          publisher: { '@type': 'Organization', name: 'HelperImmerse', url: 'https://helperimmerse.in' },
          datePublished: blog.publishedAt || blog.createdAt,
          dateModified: blog.updatedAt || blog.createdAt,
        }}
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-8">
        <Link to="/blog" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back to HelperImmerse Blog
        </Link>

        <header className="space-y-4">
          <span className="inline-block px-3 py-1 rounded-full bg-brand-50 text-brand-700 text-xs font-bold uppercase tracking-wider">
            {blog.category}
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-slate-950 tracking-tight leading-[1.15]">
            {blog.heading}
          </h1>
          <p className="text-lg sm:text-xl text-slate-600 leading-relaxed">{blog.metaDescription}</p>

          <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-slate-100 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
              <User className="h-4 w-4 text-brand-700" /> {blog.authorName}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />{' '}
              {new Date(blog.publishedAt || blog.createdAt).toLocaleDateString()}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4" /> {blog.readTimeMinutes} min read
            </span>
          </div>
        </header>

        {coverSrc && (
          <div className="rounded-3xl overflow-hidden bg-slate-900 border border-slate-200 shadow-sm">
            <img src={coverSrc} alt={blog.heading} className="w-full max-h-[460px] object-cover" />
          </div>
        )}

        <EditorialBody content={blog.content} />

        {blog.tags?.length > 0 && (
          <div className="pt-6 border-t border-slate-100 flex flex-wrap items-center gap-2">
            <Tag className="h-4 w-4 text-slate-400" />
            {blog.tags.map((tag) => (
              <span key={tag} className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-medium">
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Conversion CTA Box */}
        <div className="rounded-3xl bg-slate-950 text-white p-7 sm:p-9 space-y-4">
          <div className="text-xs font-bold uppercase tracking-widest text-sky-400">Work With HelperImmerse</div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold">
            Need ServiceNow, MERN, AI Solutions — or Bilingual Live Training?
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Whether you are building custom software for your business or preparing for a high-growth tech career,
            connect directly with our team for a custom-scoped plan.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              to="/services"
              className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold inline-flex items-center gap-1.5"
            >
              Start a Client Project <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/education"
              className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white text-sm font-semibold"
            >
              Explore Courses (Hindi &amp; English)
            </Link>
          </div>
        </div>

        {/* Related Articles */}
        {related.length > 0 && (
          <section className="pt-6 space-y-4">
            <h3 className="font-display text-xl font-bold text-slate-900">Continue Reading</h3>
            <div className="grid sm:grid-cols-3 gap-4">
              {related.map((item) => (
                <Link
                  key={item._id}
                  to={`/blog/${item.slug}`}
                  className="rounded-2xl bg-slate-50 border border-slate-200 p-4 hover:border-brand-300 transition space-y-2"
                >
                  <div className="text-[11px] font-bold text-brand-700 uppercase">{item.category}</div>
                  <div className="font-display font-bold text-sm text-slate-900 line-clamp-2">{item.heading}</div>
                  <div className="text-xs text-slate-500">{item.readTimeMinutes} min read</div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
