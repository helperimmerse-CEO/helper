import React from 'react';
import { Link } from 'react-router-dom';
import { Target, Eye, Award, Users, ShieldCheck, CheckCircle2, ArrowRight } from 'lucide-react';
import SeoMeta from '../components/SeoMeta';

const TEAM = [
  {
    name: 'Laxmi Sharma',
    role: 'Founder & Principal ServiceNow Architect',
    focus: 'Enterprise ITSM, ITOM Discovery, CMDB IRE Governance & Curriculum Leadership',
  },
  {
    name: 'Abhishek Engineering Practice',
    role: 'Lead MERN & Cloud Architecture',
    focus: 'Scalable Node.js APIs, React Platforms, Security Hardening & Vercel Serverless Systems',
  },
  {
    name: 'HelperImmerse Mentors',
    role: 'Certified Delivery & Training Faculty',
    focus: 'Hands-on Capstone Code Reviews, Live Cohorts & Technical Interview Readiness',
  },
];

export default function AboutPage() {
  return (
    <div className="bg-slate-50">
      <SeoMeta
        title="About HelperImmerse | Enterprise Tech Startup & Academy Led by Laxmi Sharma"
        description="Learn about HelperImmerse's mission, direct engineering team, ServiceNow expertise, and practical training approach combining real enterprise projects with mentorship."
        canonicalPath="/about"
      />
      <section className="bg-slate-950 text-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          <span className="text-xs font-bold uppercase tracking-widest text-sky-400">About HelperImmerse</span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold mt-2">
            Engineering Excellence Meets Practical Career Transformation
          </h1>
          <p className="text-slate-300 mt-4 text-base sm:text-lg leading-relaxed">
            HelperImmerse is a dual-pillar technology organization delivering production software &amp; ServiceNow
            solutions for enterprises while training engineers through real-world projects, live mentorship, and
            structured technical programs.
          </p>
        </div>
      </section>

      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Mission & Vision */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-white border border-slate-200 p-8 shadow-sm space-y-3">
            <div className="h-11 w-11 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center">
              <Target className="h-6 w-6" />
            </div>
            <h2 className="font-display text-2xl font-bold text-slate-900">Our Mission</h2>
            <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
              To empower businesses with reliable, secure, and maintainable software &amp; ServiceNow solutions, while
              equipping students and professionals with production-level engineering mastery rather than surface-level
              theory.
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-8 shadow-sm space-y-3">
            <div className="h-11 w-11 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
              <Eye className="h-6 w-6" />
            </div>
            <h2 className="font-display text-2xl font-bold text-slate-900">Our Vision</h2>
            <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
              To become a globally trusted technology partner for ServiceNow ITOM/ITSM and modern MERN engineering,
              known equally for engineering rigor and career-defining technical education.
            </p>
          </div>
        </div>

        {/* Core Values */}
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 mb-6">Core Engineering &amp; Education Values</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { title: 'Production First', desc: 'Every line of code and curriculum module reflects real enterprise constraints.' },
              { title: 'Security by Design', desc: 'Strict RBAC, verified payments, protected documents, and zero shortcuts.' },
              { title: 'Mentor Accountability', desc: 'Live sessions, code reviews, and direct guidance from practitioners.' },
              { title: 'Transparent Delivery', desc: 'Clear project milestones, client communication logs, and measurable outcomes.' },
            ].map((v) => (
              <div key={v.title} className="rounded-2xl bg-white border border-slate-200 p-6 space-y-2">
                <ShieldCheck className="h-5 w-5 text-brand-700" />
                <h3 className="font-display font-bold text-slate-900">{v.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Team */}
        <div>
          <div className="flex items-center gap-2 mb-6">
            <Users className="h-5 w-5 text-brand-700" />
            <h2 className="font-display text-2xl font-bold text-slate-900">Leadership &amp; Practice Leads</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {TEAM.map((member) => (
              <div key={member.name} className="rounded-2xl bg-white border border-slate-200 p-6 space-y-2 shadow-sm">
                <div className="h-12 w-12 rounded-full bg-gradient-to-br from-brand-600 to-indigo-700 text-white font-display font-bold flex items-center justify-center text-lg">
                  {member.name[0]}
                </div>
                <h3 className="font-display font-bold text-lg text-slate-900 pt-2">{member.name}</h3>
                <div className="text-xs font-semibold text-brand-700">{member.role}</div>
                <p className="text-sm text-slate-600 pt-1">{member.focus}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Achievements */}
        <div className="rounded-3xl bg-slate-900 text-white p-8 sm:p-10 grid md:grid-cols-2 gap-8 items-center">
          <div className="space-y-3">
            <Award className="h-8 w-8 text-amber-400" />
            <h2 className="font-display text-2xl font-bold">Key Achievements &amp; Standards</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              From CMDB IRE reconciliation frameworks and ServiceNow Discovery implementations to full-stack MERN
              enterprise platforms, our team builds systems designed for scale.
            </p>
          </div>
          <ul className="space-y-3 text-sm text-slate-200">
            {[
              'Multi-role enterprise platform serving Students, Clients, Employees & Admins',
              'Specialized ServiceNow ITSM, ITOM, MID Server & CMDB Health training tracks',
              'Dedicated manual payment verification & protected course document vault',
              '100% open-source, cloud-native MERN deployment architecture',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="text-center">
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-700 text-white font-semibold text-sm hover:bg-brand-800 transition"
          >
            Partner With HelperImmerse <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
