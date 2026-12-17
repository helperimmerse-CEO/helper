import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Code2,
  GraduationCap,
  Layers,
  Briefcase,
  CheckCircle2,
  Sparkles,
  Lock,
  Video,
  FileText,
  FileCheck2,
  Quote,
  Calendar,
  Download,
} from 'lucide-react';
import api, { getPublicFileUrl } from '../services/api';
import SeoMeta from '../components/SeoMeta';

const FALLBACK_TESTIMONIALS = [
  {
    name: 'Rohan Deshmukh',
    role: 'ServiceNow ITSM Engineer',
    quote:
      'The ITSM and ITOM labs at HelperImmerse gave me hands-on confidence with Discovery schedules, MID servers, and real client workflows.',
  },
  {
    name: 'Priya Nair',
    role: 'VP Engineering, FinTech Client',
    quote:
      'HelperImmerse architected our multi-role MERN portal and CMDB integration on schedule with clean code and zero security compromises.',
  },
  {
    name: 'Karthik Rao',
    role: 'Full-Stack MERN Developer',
    quote:
      'Seeing the full roadmap up front, downloading PDF study playbooks, and attending live Zoom workshops made all the difference in my interviews.',
  },
];

export default function HomePage() {
  const [overview, setOverview] = useState(null);

  useEffect(() => {
    api
      .get('/public/overview')
      .then((res) => setOverview(res.data))
      .catch(() => {});
  }, []);

  const services = overview?.services || [];
  const courses = overview?.courses || [];
  const portfolio = overview?.portfolio || [];
  const liveClasses = overview?.liveClasses || [];
  const jobs = overview?.jobs || [];
  const settings = overview?.settings;

  return (
    <div>
      <SeoMeta
        title="HelperImmerse | ServiceNow Solutions, Custom MERN Software & Live Tech Academy"
        description="Build enterprise ServiceNow all-modules solutions, custom MERN applications, AI workflows, and brand design — or join live Hindi & English courses and career support at HelperImmerse."
        canonicalPath="/"
      />
      {/* Hero Section — Clear for Clients, Students, Job Seekers & Employees */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(37,99,235,0.32),_transparent_55%),radial-gradient(ellipse_at_bottom_left,_rgba(79,70,229,0.24),_transparent_55%)]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-18 py-20 lg:py-24">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-950/90 border border-brand-500/40 text-sky-300 text-xs font-semibold tracking-wide">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Client Software Delivery &bull; Student Learning &bull; Job Helping</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08]">
                {settings?.heroBannerTitle || 'Software Development, ServiceNow Solutions & Career-Ready Tech Academy'}
              </h1>

              <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
                {settings?.heroBannerSubtitle ||
                  'Whether you are a business seeking custom web & ServiceNow engineering, a student mastering ITSM/ITOM & MERN with live Zoom classes and PDF notes, or a professional looking for jobs & resume checks — HelperImmerse is built for you.'}
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/portfolio"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-sm shadow-lg shadow-brand-600/25 transition"
                >
                  Explore Client Portfolio
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/education"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-sm backdrop-blur transition"
                >
                  <GraduationCap className="h-4 w-4 text-sky-300" />
                  Courses &amp; Free Zoom Demos
                </Link>
                <Link
                  to="/careers"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-emerald-600/90 hover:bg-emerald-500 text-white font-semibold text-sm transition"
                >
                  <Briefcase className="h-4 w-4" />
                  Jobs &amp; Resume Check
                </Link>
              </div>
            </motion.div>

            {/* Three Clear Audience Cards */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              className="lg:col-span-5 space-y-3.5"
            >
              <Link
                to="/portfolio"
                className="block rounded-2xl bg-slate-900/90 hover:bg-slate-800/90 border border-slate-700/80 p-5 transition group"
              >
                <div className="flex items-start gap-3.5">
                  <div className="h-10 w-10 rounded-xl bg-brand-600/20 text-sky-400 flex items-center justify-center shrink-0">
                    <Layers className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <div className="font-display font-bold text-base text-white flex items-center justify-between">
                      <span>For Businesses &amp; Clients</span>
                      <ArrowRight className="h-4 w-4 text-sky-400 group-hover:translate-x-1 transition" />
                    </div>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      View our delivered ServiceNow &amp; MERN portfolio, check technologies, and submit custom project
                      enquiries.
                    </p>
                  </div>
                </div>
              </Link>

              <Link
                to="/education"
                className="block rounded-2xl bg-slate-900/90 hover:bg-slate-800/90 border border-slate-700/80 p-5 transition group"
              >
                <div className="flex items-start gap-3.5">
                  <div className="h-10 w-10 rounded-xl bg-indigo-600/20 text-indigo-300 flex items-center justify-center shrink-0">
                    <GraduationCap className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <div className="font-display font-bold text-base text-white flex items-center justify-between">
                      <span>For Students &amp; Learners</span>
                      <ArrowRight className="h-4 w-4 text-indigo-300 group-hover:translate-x-1 transition" />
                    </div>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      Inspect full course roadmaps, attend Free Demo Zoom classes, and unlock live Zoom links &amp; PDF
                      notes after approval.
                    </p>
                  </div>
                </div>
              </Link>

              <Link
                to="/careers"
                className="block rounded-2xl bg-slate-900/90 hover:bg-slate-800/90 border border-slate-700/80 p-5 transition group"
              >
                <div className="flex items-start gap-3.5">
                  <div className="h-10 w-10 rounded-xl bg-emerald-600/20 text-emerald-300 flex items-center justify-center shrink-0">
                    <FileCheck2 className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <div className="font-display font-bold text-base text-white flex items-center justify-between">
                      <span>Career, Jobs &amp; Paid Job Support</span>
                      <ArrowRight className="h-4 w-4 text-emerald-300 group-hover:translate-x-1 transition" />
                    </div>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      Apply to open jobs and request a resume check for free — or book Paid Career &amp; Job Support
                      (resume building, mock interviews, career roadmaps &amp; external job application support).
                    </p>
                  </div>
                </div>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Client Portfolio Preview (Before Registration) */}
      <section className="py-18 py-20 bg-white border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-brand-700">
                For Clients — Delivered Portfolio
              </span>
              <h2 className="font-display text-3xl font-bold text-slate-900 mt-1">
                Production Projects &amp; Technologies We Build
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Review our real-world ServiceNow &amp; MERN case studies before registering or requesting a quote.
              </p>
            </div>
            <Link
              to="/portfolio"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800"
            >
              View Full Portfolio ({portfolio.length}) <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {portfolio.length === 0 ? (
              <div className="md:col-span-3 rounded-2xl bg-slate-50 border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
                Client portfolio case studies published by Administration will appear here.
              </div>
            ) : (
              portfolio.slice(0, 3).map((proj) => (
              <div
                key={proj._id}
                className="rounded-2xl bg-slate-50 border border-slate-200 p-6 flex flex-col justify-between hover:border-brand-300 transition"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full bg-brand-100 text-brand-800 text-xs font-semibold">
                      {proj.category || proj.clientSector}
                    </span>
                    <span className="text-xs text-slate-500">{proj.duration || '8 Weeks'}</span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900">{proj.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{proj.summary}</p>
                  {proj.outcomeMetrics && (
                    <div className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-1.5">
                      {proj.outcomeMetrics}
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
                <div className="pt-4 mt-4 border-t border-slate-200 flex flex-wrap gap-1.5">
                  {(proj.technologies || []).map((t) => (
                    <span key={t} className="px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700 text-xs">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Software & ServiceNow Services */}
      <section className="py-18 py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-brand-700">
                Client Development Services
              </span>
              <h2 className="font-display text-3xl font-bold text-slate-900 mt-1">
                Software, API &amp; ServiceNow Engineering
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800"
            >
              Explore All Services <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.length === 0 ? (
              <div className="md:col-span-3 rounded-2xl bg-white border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
                Engineering and consulting services published by Administration will appear here.
              </div>
            ) : (
              services.slice(0, 3).map((srv) => (
              <div
                key={srv._id}
                className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <div className="h-10 w-10 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center mb-3">
                    <Code2 className="h-5 w-5" />
                  </div>
                  <div className="text-xs font-semibold text-brand-600 uppercase tracking-wider">{srv.category}</div>
                  <h3 className="font-display text-lg font-bold text-slate-900 mt-1 mb-2">{srv.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{srv.shortDescription}</p>
                </div>
                <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap gap-1.5">
                  {(srv.technologies || []).slice(0, 4).map((tech) => (
                    <span key={tech} className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-medium">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Student Learning: Courses + Roadmaps + Free Demo & Upcoming Zoom Classes */}
      <section className="py-20 bg-white border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-brand-700">
                For Students — Curriculum, Roadmaps &amp; PDF Notes
              </span>
              <h2 className="font-display text-3xl font-bold text-slate-900 mt-1">
                Training Programs &amp; Step-by-Step Roadmaps
              </h2>
            </div>
            <Link
              to="/education"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800"
            >
              Inspect Full Curriculums <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {courses.length === 0 ? (
              <div className="md:col-span-3 rounded-2xl bg-slate-50 border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
                Training courses created from the Admin Dashboard will appear here.
              </div>
            ) : (
              courses.slice(0, 3).map((course) => (
              <div
                key={course._id}
                className="rounded-2xl bg-slate-50 border border-slate-200 p-6 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-brand-100 text-brand-800 text-xs font-semibold">
                      {course.category?.name || 'Program'}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">{course.duration}</span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-slate-900">{course.title}</h3>
                  <p className="text-sm text-slate-600">{course.shortDescription}</p>

                  {/* Roadmap Preview */}
                  {course.roadmap?.length > 0 && (
                    <div className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-2">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-brand-700">
                        Learning Roadmap
                      </div>
                      {course.roadmap.slice(0, 3).map((step) => (
                        <div key={step.phase} className="text-xs text-slate-700">
                          <span className="font-semibold text-slate-900">{step.phase}:</span> {step.title}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-2 text-xs text-slate-600 pt-1">
                    <FileText className="h-4 w-4 text-brand-700 shrink-0" />
                    <span>Includes downloadable PDF notes &amp; recorded HD lectures (unlocked after payment).</span>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-200 flex items-center justify-between gap-2">
                  <div className="text-xs font-semibold text-brand-700">
                    Custom Fee &bull; Connect for Modules &amp; Batch Quote
                  </div>
                  <Link
                    to="/education"
                    className="px-4 py-2 rounded-lg bg-brand-700 text-white text-xs font-semibold hover:bg-brand-800 transition shrink-0"
                  >
                    View Roadmap &amp; Enroll
                  </Link>
                </div>
              </div>
              ))
            )}
          </div>

          {/* Upcoming Zoom Live & Free Demo Classes */}
          <div className="rounded-3xl bg-slate-950 text-white p-7 sm:p-9 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-400">
                  <Video className="h-4 w-4" /> Live on Zoom
                </div>
                <h3 className="font-display text-2xl font-bold mt-1">
                  Upcoming Live Zoom Classes &amp; Free Demo Sessions
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 mt-1">
                  Free Demo Zoom links open immediately upon registration. Paid cohort Zoom links unlock after Admin
                  verifies your enrollment payment.
                </p>
              </div>
              <Link
                to="/register"
                className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold shrink-0"
              >
                Register for Free Demo
              </Link>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {liveClasses.length === 0 ? (
                <div className="md:col-span-2 rounded-2xl bg-slate-900 border border-slate-800 p-6 text-center text-sm text-slate-400">
                  Upcoming live Zoom classes and free demo sessions scheduled by Administration will appear here.
                </div>
              ) : (
                liveClasses.slice(0, 4).map((lc) => (
                <div
                  key={lc._id}
                  className="rounded-2xl bg-slate-900 border border-slate-800 p-5 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          lc.isFreeDemo ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {lc.isFreeDemo ? 'FREE DEMO CLASS (ZOOM)' : 'PAID COHORT (ZOOM)'}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                        <Calendar className="h-3.5 w-3.5" />
                        {new Date(lc.scheduledAt).toLocaleDateString()}
                      </span>
                    </div>
                    <h4 className="font-display font-bold text-base text-white">{lc.title}</h4>
                    <p className="text-xs text-slate-400">{lc.description}</p>
                  </div>

                  <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 text-slate-300">
                      <Lock className="h-3.5 w-3.5 text-amber-400" />
                      {lc.isFreeDemo ? 'Register / Login to Unlock Zoom Link' : 'Locked Until Payment Approval'}
                    </span>
                    <Link to="/education" className="text-sky-400 font-semibold hover:underline">
                      Details &rarr;
                    </Link>
                  </div>
                </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Job Helping, Resume Check & Open Positions */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <span className="text-xs font-bold uppercase tracking-widest text-brand-700">
                Job Helping &amp; Career Acceleration
              </span>
              <h2 className="font-display text-3xl font-bold text-slate-900">
                Apply to Tech Jobs &amp; Get Your Resume Reviewed After Login
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Register as a <strong>Visitor / Job Seeker</strong>, <strong>Student</strong>, or{' '}
                <strong>Employee</strong> to upload your resume, track review feedback directly inside your dashboard,
                and apply to open ServiceNow &amp; MERN roles.
              </p>
              <div className="space-y-2.5 pt-1">
                {[
                  'Upload PDF/DOCX resume after login & track admin review status',
                  'Apply directly to ServiceNow, MERN, and Technical Trainer openings',
                  'Request mock interviews & career roadmap guidance',
                ].map((pt) => (
                  <div key={pt} className="flex items-center gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>{pt}</span>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/careers"
                  className="px-5 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold"
                >
                  Browse Open Jobs
                </Link>
                <Link
                  to="/register"
                  className="px-5 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-800 text-sm font-semibold"
                >
                  Register for Resume Check
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-3">
              {jobs.length === 0 ? (
                <div className="rounded-2xl bg-white border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
                  Open job positions published from the Admin Dashboard will appear here.
                </div>
              ) : (
                jobs.slice(0, 3).map((job) => (
                <div
                  key={job._id}
                  className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="text-xs font-semibold text-brand-700">
                      {job.department} &bull; {job.employmentType}
                    </div>
                    <h3 className="font-display font-bold text-base text-slate-900">{job.title}</h3>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {job.location} &bull; {job.experienceLevel}
                    </div>
                  </div>
                  <Link
                    to="/careers"
                    className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-brand-700 text-white text-xs font-semibold transition shrink-0"
                  >
                    Apply
                  </Link>
                </div>
                ))
              )}
            </div>
          </div>

          {/* Testimonials */}
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 text-center mb-8">
              Trusted by Learners, Clients &amp; Engineering Teams
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              {FALLBACK_TESTIMONIALS.map((t) => (
                <div key={t.name} className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
                  <Quote className="h-6 w-6 text-brand-500" />
                  <p className="text-sm text-slate-600 leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                  <div className="pt-2 border-t border-slate-100">
                    <div className="font-semibold text-sm text-slate-900">{t.name}</div>
                    <div className="text-xs text-slate-500">{t.role}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Contact CTA */}
          <div className="rounded-3xl bg-slate-950 text-white p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center md:text-left">
              <h2 className="font-display text-2xl sm:text-3xl font-bold">
                Ready to Build Your Software, Career, or Skills?
              </h2>
              <p className="text-sm text-slate-400">
                Contact us at laxmi.helperimmerse@gmail.com or create your account today.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/contact"
                className="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-sm transition"
              >
                Contact HelperImmerse
              </Link>
              <Link
                to="/register"
                className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-sm transition"
              >
                Register Now
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
