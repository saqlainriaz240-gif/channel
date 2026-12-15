import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { usePortal } from '../context/PortalContext.tsx';
import { GCUF_SEMESTERS, type ResourceCategory } from '../types/academic.ts';

export function AboutView() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <h1 className="text-3xl font-bold text-[#06285D] dark:text-white">
        About GCUF Knowledge Tree
      </h1>
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
        <p>
          <strong>GCUF Knowledge Tree</strong> (<em>Learn • Prepare • Excel</em>) is an academic resource portal created to help students at Government College University Faisalabad (GCUF) quickly locate organized study notes, past papers, examination results guidance, scholarships, admissions updates, and practical academic calculators.
        </p>
        <p>
          Every academic post is categorized cleanly by department, degree program, and semester so you spend less time searching and more time preparing. If a note or past paper is missing, our AI Academic Assistant logs your request directly for review.
        </p>
      </div>
    </div>
  );
}

export function ContactView() {
  const { submitMissingRequest } = usePortal();
  const [form, setForm] = useState({
    requestedResource: '',
    department: '',
    degreeProgram: '',
    semester: '1st Semester',
    resourceType: 'notes' as ResourceCategory,
    studentEmail: '',
    honeypot: '',
  });
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg(null);
    try {
      const res = await submitMissingRequest(form);
      setStatusMsg(res.message);
      setForm({
        requestedResource: '',
        department: '',
        degreeProgram: '',
        semester: '1st Semester',
        resourceType: 'notes',
        studentEmail: '',
        honeypot: '',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-[#06285D] dark:text-white">
          Contact & Resource Requests
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Request missing notes, past papers, or reach out with academic resource feedback. No student account is required.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4"
      >
        <input
          required
          value={form.requestedResource}
          onChange={(e) => setForm({ ...form, requestedResource: e.target.value })}
          placeholder="Requested Resource or Degree / Semester Topic *"
          className="w-full h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            required
            value={form.department}
            onChange={(e) => setForm({ ...form, department: e.target.value })}
            placeholder="Department (e.g., Economics) *"
            className="h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
          />
          <input
            required
            value={form.degreeProgram}
            onChange={(e) => setForm({ ...form, degreeProgram: e.target.value })}
            placeholder="Degree Program (e.g., BS Economics) *"
            className="h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
          />
          <select
            value={form.semester}
            onChange={(e) => setForm({ ...form, semester: e.target.value })}
            className="h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
          >
            {GCUF_SEMESTERS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            value={form.resourceType}
            onChange={(e) =>
              setForm({ ...form, resourceType: e.target.value as ResourceCategory })
            }
            className="h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
          >
            <option value="notes">Notes</option>
            <option value="past_papers">Past Papers</option>
            <option value="results">Results</option>
            <option value="scholarships">Scholarships</option>
            <option value="admissions">Admissions</option>
          </select>
        </div>
        <input
          type="email"
          value={form.studentEmail}
          onChange={(e) => setForm({ ...form, studentEmail: e.target.value })}
          placeholder="Your Email (Optional)"
          className="w-full h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
        />
        <button
          type="submit"
          disabled={submitting}
          className="px-6 py-3 rounded-xl bg-[#078B4C] text-white text-sm font-semibold hover:opacity-95 disabled:opacity-60"
        >
          {submitting ? 'Submitting...' : 'Submit Request'}
        </button>

        {statusMsg && (
          <p className="flex items-start gap-2 text-sm font-medium text-[#078B4C] dark:text-emerald-400">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{statusMsg}</span>
          </p>
        )}
      </form>
    </div>
  );
}

export function DisclaimerView() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <h1 className="text-3xl font-bold text-[#06285D] dark:text-white">Disclaimer</h1>
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        <p>
          GCUF Knowledge Tree is an independent student-oriented academic resource portal and is not the official website of Government College University Faisalabad (GCUF).
        </p>
        <p>
          While we verify study notes, past papers, and academic guidelines carefully, students should always confirm official examination dates, merit lists, and syllabus updates directly with their respective GCUF departments and the Controller of Examinations.
        </p>
      </div>
    </div>
  );
}

export function PrivacyView() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <h1 className="text-3xl font-bold text-[#06285D] dark:text-white">Privacy Policy</h1>
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        <p>
          Students can browse all notes, past papers, results guides, scholarships, admissions, and academic calculators without creating an account.
        </p>
        <p>
          If you optionally provide an email address when requesting an unavailable academic resource, it is stored solely so the portal administrator can follow up or fulfill your request. Student emails are never displayed publicly.
        </p>
      </div>
    </div>
  );
}
