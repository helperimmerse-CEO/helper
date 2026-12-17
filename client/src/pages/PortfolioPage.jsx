import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Layers, CheckCircle2, ArrowRight, ExternalLink, Clock, Download } from 'lucide-react';
import api, { getPublicFileUrl } from '../services/api';
import SeoMeta from '../components/SeoMeta';

export default function PortfolioPage() {
  const [projects, setProjects] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('All');

  useEffect(() => {
    api
      .get('/public/portfolio')
      .then((res) => setProjects(res.data.projects || []))
      .catch(() => {});
  }, []);

  const categories = ['All', ...Array.from(new Set(projects.map((p) => p.category || 'Enterprise Software')))];
  const filtered =
    categoryFilter === 'All'
      ? projects
      : projects.filter((p) => (p.category || 'Enterprise Software') === categoryFilter);

  return (
    <div className="bg-slate-50">
      <SeoMeta
        title="Client Portfolio & Case Studies — ServiceNow, MERN & Design | HelperImmerse"
        description="Inspect real enterprise ServiceNow ITOM/HAM/SAM implementations, production MERN portals, and brand design case studies delivered by HelperImmerse."
        canonicalPath="/portfolio"
      />
      <section className="bg-slate-950 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          <span className="text-xs font-bold uppercase tracking-widest text-sky-400">
            Client Solutions &amp; Case Studies
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold mt-2">
            Enterprise Projects, Architecture &amp; Technologies Delivered
          </h1>
          <p className="text-slate-300 mt-4 text-base sm:text-lg leading-relaxed">
            Explore our ServiceNow ITSM/ITOM implementations, MERN web platforms, and API integrations before you
            register as a client or submit a project request.
          </p>
          <div className="flex flex-wrap gap-3 pt-6">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-sm transition"
            >
              Discuss a Project <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-sm transition"
            >
              Register as Client
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                categoryFilter === cat
                  ? 'bg-brand-700 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((proj) => (
            <div
              key={proj._id}
              className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                {proj.imageFileId || proj.imageUrl ? (
                  <img
                    src={proj.imageFileId ? getPublicFileUrl(proj.imageFileId) : proj.imageUrl}
                    alt={proj.title}
                    className="w-full h-44 object-cover bg-slate-100"
                  />
                ) : (
                  <div className="h-36 bg-gradient-to-br from-slate-900 via-brand-900 to-indigo-900 p-5 flex flex-col justify-between text-white">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-semibold">
                        {proj.category || 'Enterprise Software'}
                      </span>
                      <Layers className="h-5 w-5 text-sky-300" />
                    </div>
                    <div className="text-xs text-sky-200 font-medium">{proj.clientSector}</div>
                  </div>
                )}

                <div className="p-6 space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-semibold text-brand-700">{proj.clientSector}</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> {proj.duration || '8 Weeks'}
                    </span>
                  </div>
                  <h2 className="font-display text-xl font-bold text-slate-900">{proj.title}</h2>
                  <p className="text-sm text-slate-600 leading-relaxed">{proj.summary}</p>
                  {proj.outcomeMetrics && (
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 flex items-start gap-2 text-xs text-emerald-900">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>
                        <strong>Outcome:</strong> {proj.outcomeMetrics}
                      </span>
                    </div>
                  )}
                  {proj.architectureNotes && (
                    <div className="text-xs text-slate-500 bg-slate-50 rounded-lg p-2.5 border border-slate-100">
                      <strong>Stack &amp; Architecture:</strong> {proj.architectureNotes}
                    </div>
                  )}
                  {proj.caseStudyPdfFileId && (
                    <a
                      href={`${getPublicFileUrl(proj.caseStudyPdfFileId)}?download=true`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-50 border border-brand-200 text-brand-700 text-xs font-semibold hover:bg-brand-100 transition"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download Case Study PDF
                    </a>
                  )}
                </div>
              </div>

              <div className="px-6 pb-6 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {(proj.technologies || []).map((t) => (
                    <span key={t} className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-medium">
                      {t}
                    </span>
                  ))}
                </div>
                {proj.liveUrl && (
                  <a
                    href={proj.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
                  >
                    Live <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
