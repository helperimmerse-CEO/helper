import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Newspaper, Upload, Edit3, Trash2, Eye, CheckCircle2, PlusCircle } from 'lucide-react';
import api, { getPublicFileUrl } from '../../../services/api';
import { useToast } from '../../../context/ToastContext';

const EMPTY_FORM = {
  heading: '',
  title: '',
  slug: '',
  metaDescription: '',
  category: 'ServiceNow',
  tags: '',
  authorName: 'Laxmi Sharma',
  content: '',
  isPublished: true,
};

export default function AdminBlogPanel() {
  const { addToast } = useToast();
  const [blogs, setBlogs] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [coverFile, setCoverFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadBlogs = useCallback(async () => {
    try {
      const res = await api.get('/admin/blogs');
      setBlogs(res.data.blogs || []);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to load blog articles.', 'error');
    }
  }, [addToast]);

  useEffect(() => {
    loadBlogs();
  }, [loadBlogs]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('heading', form.heading);
      fd.append('title', form.title || form.heading);
      if (form.slug.trim()) fd.append('slug', form.slug.trim());
      fd.append('metaDescription', form.metaDescription);
      fd.append('category', form.category);
      fd.append('tags', form.tags);
      fd.append('authorName', form.authorName);
      fd.append('content', form.content);
      fd.append('isPublished', String(form.isPublished));
      if (coverFile) fd.append('image', coverFile);

      if (editingId) {
        const res = await api.patch(`/admin/blogs/${editingId}`, fd);
        addToast(res.data.message || 'Blog article updated.', 'success');
      } else {
        const res = await api.post('/admin/blogs', fd);
        addToast(res.data.message || 'Blog article published.', 'success');
      }
      setEditingId(null);
      setForm(EMPTY_FORM);
      setCoverFile(null);
      loadBlogs();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to save blog article.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleStartEdit = (post) => {
    setEditingId(post._id);
    setForm({
      heading: post.heading || '',
      title: post.title || '',
      slug: post.slug || '',
      metaDescription: post.metaDescription || '',
      category: post.category || 'ServiceNow',
      tags: (post.tags || []).join(', '),
      authorName: post.authorName || 'Laxmi Sharma',
      content: post.content || '',
      isPublished: Boolean(post.isPublished),
    });
    setCoverFile(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTogglePublish = async (post) => {
    try {
      await api.patch(`/admin/blogs/${post._id}`, { isPublished: !post.isPublished });
      addToast(post.isPublished ? 'Moved to drafts.' : 'Published live!', 'success');
      loadBlogs();
    } catch (err) {
      addToast(err.response?.data?.message || 'Status update failed.', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/admin/blogs/${id}`);
      addToast('Blog article deleted.', 'success');
      if (editingId === id) {
        setEditingId(null);
        setForm(EMPTY_FORM);
      }
      loadBlogs();
    } catch (err) {
      addToast(err.response?.data?.message || 'Delete failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Medium-Style Writer / Editor */}
      <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
              <Newspaper className="h-5 w-5 text-brand-700" />
              {editingId ? 'Edit Published / Draft Blog Article' : 'Write & Publish SEO Blog Article (Medium Style)'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Set Display Heading, SEO Title, Meta Description, Cover Image, and rich formatted body (`## Heading`,
              `### Subheading`, `- Bullet`, `&gt; Quote`, `**bold**`).
            </p>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_FORM);
                setCoverFile(null);
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-semibold text-slate-700 hover:bg-slate-200"
            >
              <PlusCircle className="h-3.5 w-3.5" /> New Article Instead
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 gap-3.5">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Article Headline (H1)</label>
            <input
              type="text"
              required
              value={form.heading}
              onChange={(e) => setForm({ ...form, heading: e.target.value })}
              placeholder="e.g. Complete ServiceNow All-Modules Roadmap (ITSM, ITOM, CMDB, HAM, SAM)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              SEO Page Title (&lt;title&gt; — {form.title.length}/65 chars ideal)
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Keyword-rich Google search title..."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Custom URL Slug (optional)</label>
            <input
              type="text"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder="auto-generated-from-headline-if-blank"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              SEO Meta Description &amp; Summary ({form.metaDescription.length}/160–320 chars)
            </label>
            <textarea
              rows={2}
              required
              maxLength={360}
              value={form.metaDescription}
              onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
              placeholder="Compelling search snippet that makes Google searchers & AI crawlers click..."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
          >
            <option>ServiceNow</option>
            <option>Software Engineering</option>
            <option>MERN Stack</option>
            <option>AI &amp; Automation</option>
            <option>Career &amp; Jobs</option>
            <option>Case Study</option>
          </select>

          <input
            type="text"
            value={form.tags}
            onChange={(e) => setForm({ ...form, tags: e.target.value })}
            placeholder="SEO Tags (comma-separated: ServiceNow, ITSM, MERN)"
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
          />

          <input
            type="text"
            value={form.authorName}
            onChange={(e) => setForm({ ...form, authorName: e.target.value })}
            placeholder="Author Name (e.g. Laxmi Sharma)"
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
          />

          <label className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 cursor-pointer text-xs font-medium text-slate-700">
            <Upload className="h-4 w-4 text-brand-700" />
            <span>{coverFile ? coverFile.name : editingId ? 'Replace Cover Image (optional)' : 'Upload Cover Image (JPG/PNG/WEBP)'}</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
            />
          </label>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Full Article Content (Medium Editorial Format)
            </label>
            <textarea
              rows={12}
              required
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              placeholder={`## Why Modern Teams Switch Faster\nWrite clear paragraphs with **bold key points**.\n\n### Actionable Checklist\n- Point one\n- Point two\n\n> Pro Tip: Include clear answers to client & student questions so Google & AI cite your article.`}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono leading-relaxed"
            />
          </div>

          <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
              />
              Publish live immediately (visible at /blog)
            </label>

            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold disabled:opacity-60"
            >
              {saving ? 'Saving...' : editingId ? 'Save Updated Article' : form.isPublished ? 'Publish Blog Article' : 'Save Draft'}
            </button>
          </div>
        </form>
      </div>

      {/* Published & Draft Blogs List */}
      <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-900">All Blog Articles ({blogs.length})</h2>
        {blogs.length === 0 ? (
          <p className="text-sm text-slate-500">No blog articles created yet.</p>
        ) : (
          <div className="space-y-3">
            {blogs.map((post) => (
              <div
                key={post._id}
                className="rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  {(post.coverImageFileId || post.coverImageUrl) && (
                    <img
                      src={post.coverImageFileId ? getPublicFileUrl(post.coverImageFileId) : post.coverImageUrl}
                      alt={post.heading}
                      className="w-16 h-16 rounded-lg object-cover bg-slate-100 shrink-0"
                    />
                  )}
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          post.isPublished ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {post.isPublished ? 'Published' : 'Draft'}
                      </span>
                      <span className="text-xs font-semibold text-brand-700">{post.category}</span>
                      <span className="text-xs text-slate-400">&bull; {post.readTimeMinutes} min read</span>
                    </div>
                    <div className="font-semibold text-sm text-slate-900">{post.heading}</div>
                    <div className="text-xs text-slate-500 line-clamp-1">{post.metaDescription}</div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {post.isPublished && (
                    <Link
                      to={`/blog/${post.slug}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200"
                    >
                      <Eye className="h-3.5 w-3.5" /> View
                    </Link>
                  )}
                  <button
                    onClick={() => handleStartEdit(post)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand-50 text-brand-700 text-xs font-semibold hover:bg-brand-100"
                  >
                    <Edit3 className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    onClick={() => handleTogglePublish(post)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold hover:bg-emerald-100"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> {post.isPublished ? 'Unpublish' : 'Publish'}
                  </button>
                  <button
                    onClick={() => handleDelete(post._id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
