import React, { useMemo, useState, useEffect } from 'react';
import { Search, SlidersHorizontal, FileQuestion, CheckCircle2 } from 'lucide-react';
import { usePortal } from '../context/PortalContext.tsx';
import { searchAcademicPosts } from '../lib/searchEngine.ts';
import {
  CATEGORY_DESCRIPTIONS,
  CATEGORY_LABELS,
  GCUF_SEMESTERS,
  type ResourceCategory,
} from '../types/academic.ts';
import type { PageRoute } from './Header.tsx';
import { PostCard } from './PostCard.tsx';

const SUGGESTIONS = [
  'BS Economics 6th Semester',
  'Development Economics',
  'Data Structures Past Papers',
  'GCUF Syllabus',
  'Environmental Economics',
  'Scholarships',
];

export function CategoryView({
  category,
  initialSemester,
  onNavigate,
}: {
  category: ResourceCategory;
  initialSemester?: string;
  onNavigate: (route: PageRoute) => void;
}) {
  const { posts } = usePortal();
  const [department, setDepartment] = useState('all');
  const [program, setProgram] = useState('all');
  const [semester, setSemester] = useState(initialSemester || 'all');
  const [keyword, setKeyword] = useState('');

  useEffect(() => {
    setSemester(initialSemester || 'all');
  }, [initialSemester, category]);

  const categoryPosts = useMemo(
    () => posts.filter((p) => p.category === category && p.isPublished),
    [posts, category]
  );

  const departments = useMemo(
    () => Array.from(new Set(categoryPosts.map((p) => p.department).filter(Boolean))).sort(),
    [categoryPosts]
  );
  const programs = useMemo(
    () => Array.from(new Set(categoryPosts.map((p) => p.degreeProgram).filter(Boolean))).sort(),
    [categoryPosts]
  );

  const results = useMemo(
    () =>
      searchAcademicPosts(posts, {
        category,
        department,
        degreeProgram: program,
        semester,
        query: keyword,
      }).map((r) => r.post),
    [posts, category, department, program, semester, keyword]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-semibold text-[#078B4C] dark:text-emerald-400">
          Academic Category
        </p>
        <h1 className="text-3xl font-bold text-[#06285D] dark:text-white">
          {CATEGORY_LABELS[category]}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
          {CATEGORY_DESCRIPTIONS[category]}
        </p>
      </div>

      {/* Hierarchy Filters */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <input
          type="search"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Filter by keyword, program, or topic..."
          className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
        />
        <select
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          aria-label="Filter by department"
          className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
        >
          <option value="all">All Departments</option>
          {departments.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
        <select
          value={program}
          onChange={(e) => setProgram(e.target.value)}
          aria-label="Filter by degree program"
          className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
        >
          <option value="all">All Degree Programs</option>
          {programs.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <select
          value={semester}
          onChange={(e) => setSemester(e.target.value)}
          aria-label="Filter by semester"
          className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
        >
          <option value="all">All Semesters</option>
          {GCUF_SEMESTERS.filter((s) => s !== 'All Semesters').map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {results.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center space-y-3">
          <p className="text-base font-semibold text-[#06285D] dark:text-white">
            No resources match the selected filters yet.
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Clear your filters or submit a missing resource request using our search page.
          </p>
          <button
            type="button"
            onClick={() => {
              setDepartment('all');
              setProgram('all');
              setSemester('all');
              setKeyword('');
            }}
            className="px-4 py-2 rounded-lg bg-[#06285D] text-white text-xs font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {results.map((post) => (
            <PostCard key={post.id} post={post} onNavigate={onNavigate} />
          ))}
        </div>
      )}
    </div>
  );
}

export function SearchView({
  initialQuery = '',
  onNavigate,
}: {
  initialQuery?: string;
  onNavigate: (route: PageRoute) => void;
}) {
  const { posts, submitMissingRequest } = usePortal();
  const [queryText, setQueryText] = useState(initialQuery);
  const [category, setCategory] = useState<ResourceCategory | 'all'>('all');
  const [semester, setSemester] = useState('all');

  const [reqOpen, setReqOpen] = useState(false);
  const [reqForm, setReqForm] = useState({
    requestedResource: initialQuery,
    department: '',
    degreeProgram: '',
    semester: '6th Semester',
    resourceType: 'notes' as ResourceCategory,
    studentEmail: '',
    honeypot: '',
  });
  const [reqMessage, setReqMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setQueryText(initialQuery);
    setReqForm((prev) => ({ ...prev, requestedResource: initialQuery }));
  }, [initialQuery]);

  const rankedResults = useMemo(
    () =>
      searchAcademicPosts(posts, {
        query: queryText,
        category,
        semester,
      }),
    [posts, queryText, category, semester]
  );

  const handleMissingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setReqMessage(null);
    try {
      const res = await submitMissingRequest(reqForm);
      setReqMessage(res.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-[#06285D] dark:text-white">
          Smart Academic Search
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Search across GCUF notes, past papers, results, scholarships, and admissions with typo tolerance.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="search"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="Search by title, degree program, semester, or keyword..."
              className="w-full h-11 pl-10 pr-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
            />
          </div>
          <div className="md:col-span-3 flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ResourceCategory | 'all')}
              aria-label="Filter category"
              className="w-full h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
            >
              <option value="all">All Categories</option>
              <option value="notes">Quality Notes</option>
              <option value="past_papers">Past Papers</option>
              <option value="results">Results & Updates</option>
              <option value="scholarships">Scholarships</option>
              <option value="admissions">Admissions</option>
            </select>
          </div>
          <div className="md:col-span-3">
            <select
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              aria-label="Filter semester"
              className="w-full h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
            >
              <option value="all">All Semesters</option>
              {GCUF_SEMESTERS.filter((s) => s !== 'All Semesters').map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500 dark:text-slate-400">Suggestions:</span>
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setQueryText(s)}
              className="px-2.5 py-1 rounded-md bg-[#F4F8FF] dark:bg-slate-800 text-[#06285D] dark:text-[#FFC928] hover:underline"
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {rankedResults.length > 0 ? (
        <div className="space-y-4">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
            Showing {rankedResults.length} matching academic resource
            {rankedResults.length === 1 ? '' : 's'}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rankedResults.map(({ post }) => (
              <PostCard key={post.id} post={post} onNavigate={onNavigate} />
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 space-y-5">
          <div className="space-y-1.5">
            <h2 className="text-xl font-bold text-[#06285D] dark:text-white">
              Sorry! This resource is not currently available on GCUF Knowledge Tree.
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Would you like to request this resource? Submit your details below without creating an account.
            </p>
          </div>

          {!reqOpen ? (
            <button
              type="button"
              onClick={() => {
                setReqForm((prev) => ({
                  ...prev,
                  requestedResource: queryText || prev.requestedResource,
                }));
                setReqOpen(true);
              }}
              className="px-5 py-2.5 rounded-lg bg-[#078B4C] text-white text-sm font-semibold inline-flex items-center gap-2"
            >
              <FileQuestion className="w-4 h-4" />
              <span>Request Missing Resource</span>
            </button>
          ) : (
            <form onSubmit={handleMissingSubmit} className="max-w-xl space-y-3">
              <input
                required
                value={reqForm.requestedResource}
                onChange={(e) =>
                  setReqForm({ ...reqForm, requestedResource: e.target.value })
                }
                placeholder="Requested Resource Title"
                className="w-full h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  value={reqForm.department}
                  onChange={(e) => setReqForm({ ...reqForm, department: e.target.value })}
                  placeholder="Department (e.g., Economics)"
                  className="h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
                />
                <input
                  required
                  value={reqForm.degreeProgram}
                  onChange={(e) =>
                    setReqForm({ ...reqForm, degreeProgram: e.target.value })
                  }
                  placeholder="Degree Program (e.g., BS Economics)"
                  className="h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={reqForm.semester}
                  onChange={(e) => setReqForm({ ...reqForm, semester: e.target.value })}
                  className="h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
                >
                  {GCUF_SEMESTERS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <select
                  value={reqForm.resourceType}
                  onChange={(e) =>
                    setReqForm({
                      ...reqForm,
                      resourceType: e.target.value as ResourceCategory,
                    })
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
                value={reqForm.studentEmail}
                onChange={(e) =>
                  setReqForm({ ...reqForm, studentEmail: e.target.value })
                }
                placeholder="Student Email (Optional)"
                className="w-full h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
              />
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-lg bg-[#078B4C] text-white text-sm font-semibold disabled:opacity-60"
              >
                {submitting ? 'Submitting...' : 'Submit Resource Request'}
              </button>
              {reqMessage && (
                <p className="flex items-start gap-2 text-sm font-medium text-[#078B4C] dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{reqMessage}</span>
                </p>
              )}
            </form>
          )}
        </div>
      )}
    </div>
  );
}
