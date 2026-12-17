import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, BookOpen, Clock, User, ArrowRight, Sparkles } from 'lucide-react';
import api, { getPublicFileUrl } from '../services/api';
import SeoMeta from '../components/SeoMeta';

const CATEGORIES = ['All', 'ServiceNow', 'Software Engineering', 'MERN Stack', 'AI & Automation', 'Career & Jobs'];

export default function BlogListPage() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    setLoading(true);
    api
      .get('/public/blogs', {
        params: {
          category: category !== 'All' ? category : undefined,
          search: search.trim() || undefined,
        },
      })
      .then((res) => setBlogs(res.data.blogs || []))
      .catch(() => setBlogs([]))
      .finally(() => setLoading(false));
  }, [category, search]);

  const featured = blogs[0];
  const rest = blogs.slice(1);

  return (
    <div className="bg-slate-50 min-h-screen">
      <SeoMeta
        title="HelperImmerse Blog | ServiceNow, MERN Stack, AI & Career Insights"
        description="Read practical, production-tested guides on ServiceNow all modules (ITSM, ITOM, CMDB, HAM, SAM, HRSD, SecOps), custom MERN engineering, AI workflows, and technical career growth."
        canonicalPath="/blog"
      />

      <section className="bg-slate-950 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-sky-400">
            <Sparkles className="h-3.5 w-3.5" /> HelperImmerse Editorial Publication
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold mt-2">
            Engineering Insights, ServiceNow Playbooks &amp; Growth Guides
          </h1>
          <p className="text-slate-300 mt-4 text-base sm:text-lg leading-relaxed">
            Deep technical articles written for business founders scaling custom software and engineers mastering
            ServiceNow, MERN, AI automation, and career readiness.
          </p>
        </div>
      </section>

      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Filter & Search Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                  category === cat
                    ? 'bg-brand-700 text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search articles, ServiceNow, MERN..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30"
            />
          </div>
        </div>

        {loading ? (
          <div className="py-16 text-center text-sm text-slate-500">Loading published articles...</div>
        ) : blogs.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-12 text-center space-y-2">
            <BookOpen className="h-8 w-8 text-slate-400 mx-auto" />
            <p className="text-base font-semibold text-slate-800">No published articles match this filter yet.</p>
            <p className="text-xs text-slate-500">
              Articles published from the Admin Blog Studio appear here automatically.
            </p>
          </div>
        ) : (
          <div className="space-y-10">
            {/* Featured Lead Article */}
            {featured && (
              <Link
                to={`/blog/${featured.slug}`}
                className="group grid lg:grid-cols-12 rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition"
              >
                {(featured.coverImageFileId || featured.coverImageUrl) && (
                  <div className="lg:col-span-6 bg-slate-900 overflow-hidden max-h-[400px]">
                    <img
                      src={
                        featured.coverImageFileId
                          ? getPublicFileUrl(featured.coverImageFileId)
                          : featured.coverImageUrl
                      }
                      alt={featured.heading}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition duration-300"
                    />
                  </div>
                )}
                <div
                  className={`${
                    featured.coverImageFileId || featured.coverImageUrl ? 'lg:col-span-6' : 'lg:col-span-12'
                  } p-7 sm:p-10 flex flex-col justify-between space-y-5`}
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-brand-50 text-brand-700 text-xs font-bold">
                        Featured &bull; {featured.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                        <Clock className="h-3.5 w-3.5" /> {featured.readTimeMinutes} min read
                      </span>
                    </div>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 group-hover:text-brand-700 transition">
                      {featured.heading}
                    </h2>
                    <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{featured.metaDescription}</p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                      <User className="h-3.5 w-3.5 text-brand-700" /> {featured.authorName} &bull;{' '}
                      {new Date(featured.publishedAt || featured.createdAt).toLocaleDateString()}
                    </span>
                    <span className="inline-flex items-center gap-1 font-bold text-brand-700">
                      Read Article <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              </Link>
            )}

            {/* Remaining Editorial Articles */}
            {rest.length > 0 && (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {rest.map((post) => (
                  <Link
                    key={post._id}
                    to={`/blog/${post.slug}`}
                    className="group rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between"
                  >
                    <div>
                      {(post.coverImageFileId || post.coverImageUrl) && (
                        <div className="h-48 bg-slate-900 overflow-hidden">
                          <img
                            src={post.coverImageFileId ? getPublicFileUrl(post.coverImageFileId) : post.coverImageUrl}
                            alt={post.heading}
                            className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-300"
                          />
                        </div>
                      )}
                      <div className="p-6 space-y-2.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="px-2.5 py-0.5 rounded-full bg-brand-50 text-brand-700 font-semibold">
                            {post.category}
                          </span>
                          <span className="text-slate-500">{post.readTimeMinutes} min read</span>
                        </div>
                        <h3 className="font-display text-lg font-bold text-slate-900 group-hover:text-brand-700 transition leading-snug">
                          {post.heading}
                        </h3>
                        <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed">{post.metaDescription}</p>
                      </div>
                    </div>

                    <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                      <span>{post.authorName}</span>
                      <span className="font-semibold text-brand-700 inline-flex items-center gap-1">
                        Read <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
