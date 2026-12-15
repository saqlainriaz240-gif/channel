import React, { useState, useMemo } from 'react';
import {
  LogIn,
  LogOut,
  Plus,
  Edit3,
  Trash2,
  Download,
  RefreshCw,
  CheckCircle2,
  Database,
  Settings,
  FileText,
  Inbox,
  LayoutDashboard,
  KeyRound,
  Eye,
  EyeOff,
  AlertCircle,
  Sparkles,
  Upload,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext.tsx';
import {
  CATEGORY_LABELS,
  GCUF_SEMESTERS,
  type AcademicPost,
  type PostFaqItem,
  type RequestStatus,
  type ResourceCategory,
} from '../types/academic.ts';

type AdminTab = 'overview' | 'content' | 'requests' | 'settings';

const ASSET_THUMBNAILS = [
  { label: 'Notes Desk Photo', url: '/src/assets/images/thumb_quality_notes_1797321170157.jpg' },
  { label: 'Past Papers Photo', url: '/src/assets/images/thumb_past_papers_1797321170846.jpg' },
  { label: 'Results Notice Board', url: '/src/assets/images/thumb_results_updates_1797321170446.jpg' },
  { label: 'Scholarships Folio', url: '/src/assets/images/thumb_scholarships_1797321170402.jpg' },
  { label: 'Admissions Prospectus', url: '/src/assets/images/thumb_admissions_1797321170561.jpg' },
  { label: 'GCUF Campus Hero', url: '/src/assets/images/hero_gcuf_campus_1797321170277.jpg' },
];

export function AdminDashboardView() {
  const {
    user,
    authReady,
    isAdmin,
    isFirebaseAdmin,
    adminUsername,
    adminAuthStatus,
    signInWithGoogle,
    signInWithEmailPassword,
    claimAdminCredentials,
    loginWithCredentials,
    logout,
    allPosts,
    taxonomy,
    requests,
    siteSettings,
    privateSettings,
    usingStarterCatalog,
    seedStarterPosts,
    savePost,
    removePost,
    addTaxonomyItem,
    removeTaxonomyItem,
    saveSiteSettings,
    savePrivateSettings,
    updateMissingRequestStatus,
    retryMissingRequestEmail,
    deleteMissingRequest,
    generatePostSeo,
    uploadPostImage,
  } = usePortal();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [seoGenerating, setSeoGenerating] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);

  // Admin Credentials Login / Setup State
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);

  // Optional Firebase Email/Password Bridge inside dashboard
  const [showFbEmailConnect, setShowFbEmailConnect] = useState(false);
  const [fbEmail, setFbEmail] = useState('');
  const [fbPassword, setFbPassword] = useState('');

  const handleGoogleSignIn = async (target: 'login' | 'connect') => {
    if (googleBusy) return;
    if (target === 'login') {
      setAuthError(null);
    } else {
      setFeedback(null);
    }
    setGoogleBusy(true);
    try {
      await signInWithGoogle();
      if (target === 'connect') {
        setFeedback('Google Admin session connected.');
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to sign in with Google right now.';
      if (target === 'login') {
        setAuthError(msg);
      } else {
        setFeedback(msg);
      }
    } finally {
      setGoogleBusy(false);
    }
  };

  // Post Editor State (Department, Degree Program, Semester + SEO/AEO/GEO — no subject-wise entry)
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [postForm, setPostForm] = useState({
    title: '',
    slug: '',
    category: 'notes' as ResourceCategory,
    department: '',
    degreeProgram: '',
    semester: '1st Semester',
    academicYear: '2025-2026',
    description: '',
    content: '',
    pdfUrl: '',
    thumbnailUrl: ASSET_THUMBNAILS[0].url,
    sourceReference: '',
    authorName: 'GCUF Knowledge Tree Editorial Team',
    seoTitle: '',
    metaDescription: '',
    focusKeyword: '',
    directAnswer: '',
    keyTakeawaysText: '',
    entityTagsText: '',
    faqs: [] as PostFaqItem[],
    keywordsText: '',
    isPublished: true,
  });

  // Taxonomy Form State
  const [taxForm, setTaxForm] = useState({
    type: 'department' as 'department' | 'program' | 'semester',
    name: '',
    departmentName: '',
    programName: '',
    semesterLabel: '',
    code: '',
  });

  // Requests Filter State
  const [reqSearch, setReqSearch] = useState('');
  const [reqDeptFilter, setReqDeptFilter] = useState('all');
  const [reqSemFilter, setReqSemFilter] = useState('all');
  const [reqTypeFilter, setReqTypeFilter] = useState('all');

  // Settings Forms
  const [siteForm, setSiteForm] = useState(siteSettings);
  const [privForm, setPrivForm] = useState(privateSettings);

  React.useEffect(() => {
    setSiteForm(siteSettings);
  }, [siteSettings]);

  React.useEffect(() => {
    setPrivForm(privateSettings);
  }, [privateSettings]);

  const filteredRequests = useMemo(() => {
    return requests.filter((r) => {
      if (reqDeptFilter !== 'all' && r.department !== reqDeptFilter) return false;
      if (reqSemFilter !== 'all' && r.semester !== reqSemFilter) return false;
      if (reqTypeFilter !== 'all' && r.resourceType !== reqTypeFilter) return false;
      if (reqSearch.trim()) {
        const q = reqSearch.toLowerCase();
        const hay = `${r.requestCode} ${r.requestedResource} ${r.department} ${r.degreeProgram} ${r.studentEmail || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [requests, reqDeptFilter, reqSemFilter, reqTypeFilter, reqSearch]);

  const reqDepartments = useMemo(
    () => Array.from(new Set(requests.map((r) => r.department).filter(Boolean))),
    [requests]
  );

  if (!authReady || !adminAuthStatus.loaded) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-sm text-slate-600 dark:text-slate-300">
        Checking administrator session...
      </div>
    );
  }

  if (!isAdmin) {
    const needsSetup = !adminAuthStatus.envConfigured && !adminAuthStatus.claimed;

    const handleCredentialSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setAuthError(null);
      if (needsSetup) {
        if (loginUsername.trim().length < 3) {
          setAuthError('Username must be at least 3 characters.');
          return;
        }
        if (loginPassword.length < 8) {
          setAuthError('Password must be at least 8 characters.');
          return;
        }
        if (loginPassword !== confirmPassword) {
          setAuthError('Passwords do not match.');
          return;
        }
      }
      setAuthBusy(true);
      try {
        if (needsSetup) {
          await claimAdminCredentials(loginUsername, loginPassword);
        } else {
          await loginWithCredentials(loginUsername, loginPassword);
        }
        setLoginPassword('');
        setConfirmPassword('');
      } catch (err) {
        setAuthError(
          err instanceof Error ? err.message : 'Unable to verify administrator credentials.'
        );
      } finally {
        setAuthBusy(false);
      }
    };

    return (
      <div className="max-w-md mx-auto px-4 py-14">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 space-y-6 shadow-sm">
          <div className="text-center space-y-2">
            <div className="mx-auto w-12 h-12 rounded-xl bg-[#06285D] flex items-center justify-center">
              <KeyRound className="w-6 h-6 text-[#FFC928]" />
            </div>
            <h1 className="text-2xl font-bold text-[#06285D] dark:text-white">
              {needsSetup ? 'Set Up Admin Login' : 'Administrator Sign-In'}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {needsSetup
                ? 'Create a specific administrator username and password to secure the GCUF Knowledge Tree dashboard.'
                : 'Enter your administrator username and password to manage posts, student requests, and settings.'}
            </p>
          </div>

          {user && (
            <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 space-y-2">
              <p>
                Signed into Google as <strong>{user.email}</strong>, which is not in the authorized Google admin list.
              </p>
              <button
                type="button"
                onClick={logout}
                className="font-semibold underline text-[#06285D] dark:text-[#FFC928]"
              >
                Sign out Google account
              </button>
            </div>
          )}

          {authError && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleCredentialSubmit} className="space-y-4">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              Admin Username
              <input
                type="text"
                required
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                placeholder={needsSetup ? 'Choose username (min 3 chars)' : 'Enter admin username'}
                className="mt-1.5 w-full h-11 px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm font-normal text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#06285D]"
              />
            </label>

            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              Admin Password
              <div className="relative mt-1.5">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete={needsSetup ? 'new-password' : 'current-password'}
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder={needsSetup ? 'Create password (min 8 chars)' : 'Enter admin password'}
                  className="w-full h-11 pl-3.5 pr-10 rounded-xl border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm font-normal text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#06285D]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </label>

            {needsSetup && (
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Confirm Password
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="mt-1.5 w-full h-11 px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm font-normal text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#06285D]"
                />
              </label>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="w-full h-11 rounded-xl bg-[#06285D] hover:bg-[#031B43] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <LogIn className="w-4 h-4 text-[#FFC928]" />
              <span>
                {authBusy
                  ? 'Verifying...'
                  : needsSetup
                    ? 'Save Credentials & Enter Dashboard'
                    : 'Sign In to Dashboard'}
              </span>
            </button>
          </form>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
            <span className="px-3 text-[11px] uppercase tracking-wider text-slate-400">or</span>
            <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
          </div>

          <button
            type="button"
            disabled={googleBusy}
            onClick={() => handleGoogleSignIn('login')}
            className="w-full h-10 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-[#F4F8FF] dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold text-xs inline-flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <span>
              {googleBusy
                ? 'Waiting for Google Sign-In...'
                : 'Sign in with Authorized Google Account'}
            </span>
          </button>
        </div>
      </div>
    );
  }

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const cleanSlug =
        postForm.slug.trim() ||
        postForm.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');

      await savePost(
        {
          title: postForm.title.trim(),
          slug: cleanSlug,
          category: postForm.category,
          department: postForm.department.trim(),
          degreeProgram: postForm.degreeProgram.trim(),
          semester: postForm.semester,
          academicYear: postForm.academicYear.trim(),
          description: postForm.description.trim(),
          content: postForm.content.trim(),
          pdfUrl: postForm.pdfUrl.trim(),
          thumbnailUrl: postForm.thumbnailUrl.trim(),
          sourceReference: postForm.sourceReference.trim(),
          authorName: postForm.authorName.trim(),
          seoTitle: postForm.seoTitle.trim(),
          metaDescription: postForm.metaDescription.trim(),
          focusKeyword: postForm.focusKeyword.trim(),
          directAnswer: postForm.directAnswer.trim(),
          keyTakeaways: postForm.keyTakeawaysText
            .split('\n')
            .map((line) => line.trim())
            .filter(Boolean)
            .slice(0, 10),
          faqs: postForm.faqs
            .filter((f) => f.question.trim() && f.answer.trim())
            .slice(0, 8),
          entityTags: postForm.entityTagsText
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean)
            .slice(0, 10),
          keywords: postForm.keywordsText
            .split(',')
            .map((k) => k.trim())
            .filter(Boolean)
            .slice(0, 15),
          isPublished: postForm.isPublished,
        },
        editingId
      );

      setFeedback(
        editingId
          ? 'Academic post updated with SEO/AEO/GEO metadata and re-indexed for AI search.'
          : 'Academic post published with SEO/AEO/GEO metadata and indexed for AI search.'
      );
      setEditingId(undefined);
      setPostForm({
        title: '',
        slug: '',
        category: 'notes',
        department: '',
        degreeProgram: '',
        semester: '1st Semester',
        academicYear: '2025-2026',
        description: '',
        content: '',
        pdfUrl: '',
        thumbnailUrl: ASSET_THUMBNAILS[0].url,
        sourceReference: '',
        authorName: 'GCUF Knowledge Tree Editorial Team',
        seoTitle: '',
        metaDescription: '',
        focusKeyword: '',
        directAnswer: '',
        keyTakeawaysText: '',
        entityTagsText: '',
        faqs: [],
        keywordsText: '',
        isPublished: true,
      });
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Failed to save post.');
    } finally {
      setBusy(false);
    }
  };

  const handleAutoGenerateSeo = async () => {
    if (!postForm.title.trim()) {
      setFeedback('Enter a Post Title first so SEO, AEO & GEO fields can be generated.');
      return;
    }
    setSeoGenerating(true);
    setFeedback(null);
    try {
      const generated = await generatePostSeo({
        title: postForm.title.trim(),
        category: postForm.category,
        department: postForm.department.trim(),
        degreeProgram: postForm.degreeProgram.trim(),
        semester: postForm.semester,
        description: postForm.description.trim(),
        content: postForm.content.trim(),
      });
      setPostForm((prev) => ({
        ...prev,
        seoTitle: generated.seoTitle || prev.seoTitle,
        metaDescription: generated.metaDescription || prev.metaDescription,
        focusKeyword: generated.focusKeyword || prev.focusKeyword,
        directAnswer: generated.directAnswer || prev.directAnswer,
        keyTakeawaysText:
          generated.keyTakeaways.length > 0
            ? generated.keyTakeaways.join('\n')
            : prev.keyTakeawaysText,
        faqs: generated.faqs.length > 0 ? generated.faqs : prev.faqs,
        entityTagsText:
          generated.entityTags.length > 0
            ? generated.entityTags.join(', ')
            : prev.entityTagsText,
        keywordsText:
          generated.keywords.length > 0 ? generated.keywords.join(', ') : prev.keywordsText,
      }));
      setFeedback('SEO, AEO & GEO metadata drafted. Review and save your post.');
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : 'Could not auto-generate SEO/AEO/GEO metadata.'
      );
    } finally {
      setSeoGenerating(false);
    }
  };

  const seoReadinessScore = useMemo(() => {
    let score = 0;
    if (postForm.seoTitle.trim().length >= 25) score += 15;
    if (postForm.metaDescription.trim().length >= 80) score += 15;
    if (postForm.focusKeyword.trim().length >= 3) score += 10;
    if (postForm.directAnswer.trim().length >= 60) score += 20;
    if (postForm.keyTakeawaysText.split('\n').filter((l) => l.trim()).length >= 2) score += 15;
    if (postForm.faqs.filter((f) => f.question.trim() && f.answer.trim()).length >= 1) score += 15;
    if (postForm.sourceReference.trim().length >= 3 && postForm.keywordsText.trim().length >= 3) {
      score += 10;
    }
    return score;
  }, [postForm]);

  const startEditPost = (p: AcademicPost) => {
    setEditingId(p.id);
    setPostForm({
      title: p.title,
      slug: p.slug,
      category: p.category,
      department: p.department,
      degreeProgram: p.degreeProgram,
      semester: p.semester || '1st Semester',
      academicYear: p.academicYear || '',
      description: p.description,
      content: p.content,
      pdfUrl: p.pdfUrl || '',
      thumbnailUrl: p.thumbnailUrl || ASSET_THUMBNAILS[0].url,
      sourceReference: p.sourceReference || '',
      authorName: p.authorName || 'GCUF Knowledge Tree Editorial Team',
      seoTitle: p.seoTitle || '',
      metaDescription: p.metaDescription || '',
      focusKeyword: p.focusKeyword || '',
      directAnswer: p.directAnswer || '',
      keyTakeawaysText: (p.keyTakeaways || []).join('\n'),
      entityTagsText: (p.entityTags || []).join(', '),
      faqs: p.faqs || [],
      keywordsText: (p.keywords || []).join(', '),
      isPublished: p.isPublished,
    });
    setTab('content');
  };

  const exportRequestsCsv = () => {
    const headers = [
      'Request ID',
      'Resource',
      'Department',
      'Degree Program',
      'Semester',
      'Type',
      'Student Email',
      'Duplicate',
      'Status',
      'Email Status',
    ];
    const rows = filteredRequests.map((r) =>
      [
        r.requestCode,
        r.requestedResource,
        r.department,
        r.degreeProgram,
        r.semester,
        r.resourceType,
        r.studentEmail || '',
        r.isDuplicate ? 'Yes' : 'No',
        r.status,
        r.emailStatus,
      ]
        .map((v) => `"${String(v).replaceAll('"', '""')}"`)
        .join(',')
    );
    const csvContent = `${headers.join(',')}\n${rows.join('\n')}`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'gcuf-missing-resource-requests.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const publishedCount = allPosts.filter((p) => p.isPublished).length;
  const pendingReqCount = requests.filter((r) => r.status === 'pending').length;
  const completedReqCount = requests.filter((r) => r.status === 'completed').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Top Admin Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-[#06285D] dark:text-white">
            GCUF Knowledge Tree Admin Dashboard
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Signed in as {adminUsername || user?.email || 'Administrator'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            {[
              { id: 'overview', label: 'Overview', icon: LayoutDashboard },
              { id: 'content', label: 'Content & Hierarchy', icon: FileText },
              { id: 'requests', label: 'Missing Requests', icon: Inbox },
              { id: 'settings', label: 'Website Settings', icon: Settings },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id as AdminTab)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 ${
                    tab === item.id
                      ? 'bg-[#06285D] text-[#FFC928]'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-[#F4F8FF] dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={logout}
            className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {!isFirebaseAdmin && (
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-sm font-bold text-[#06285D] dark:text-white">
                Connect Database Write Session
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                To publish or edit Firestore posts and view private student requests, connect your authorized Firebase Admin account.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={googleBusy}
                onClick={() => handleGoogleSignIn('connect')}
                className="px-3.5 py-2 rounded-lg bg-[#06285D] text-white text-xs font-semibold disabled:opacity-60"
              >
                {googleBusy ? 'Connecting Google...' : 'Connect Google Admin'}
              </button>
              <button
                type="button"
                onClick={() => setShowFbEmailConnect((prev) => !prev)}
                className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold"
              >
                Use Email & Password
              </button>
            </div>
          </div>

          {showFbEmailConnect && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setFeedback(null);
                try {
                  await signInWithEmailPassword(fbEmail, fbPassword);
                  setFbPassword('');
                  setShowFbEmailConnect(false);
                  setFeedback('Firebase database session connected.');
                } catch (err) {
                  setFeedback(
                    err instanceof Error
                      ? err.message
                      : 'Could not verify Firebase email/password.'
                  );
                }
              }}
              className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-200 dark:border-slate-800"
            >
              <input
                type="email"
                required
                value={fbEmail}
                onChange={(e) => setFbEmail(e.target.value)}
                placeholder="Authorized admin email"
                className="h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-xs"
              />
              <input
                type="password"
                required
                value={fbPassword}
                onChange={(e) => setFbPassword(e.target.value)}
                placeholder="Firebase password"
                className="h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-xs"
              />
              <button
                type="submit"
                className="h-9 rounded-lg bg-[#078B4C] text-white text-xs font-semibold"
              >
                Connect Database
              </button>
            </form>
          )}
        </div>
      )}

      {feedback && (
        <div className="p-3.5 rounded-xl bg-[#078B4C]/10 border border-[#078B4C]/30 text-[#078B4C] dark:text-emerald-400 text-sm font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* OVERVIEW TAB */}
      {tab === 'overview' && (
        <div className="space-y-6">
          {(allPosts.length === 0 || usingStarterCatalog) && (
            <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-[#FFC928] flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-base font-bold text-[#06285D] dark:text-white flex items-center gap-2">
                  <Database className="w-4 h-4 text-[#078B4C]" />
                  <span>Initialize Firestore Academic Catalog</span>
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Save the 8 starter GCUF academic posts (BS Economics, BSCS Past Papers, Syllabus, Results, Scholarships, Admissions) directly into your Firestore database so you can edit or expand them.
                </p>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  setFeedback(null);
                  try {
                    await seedStarterPosts();
                    setFeedback('Starter academic posts saved to Firestore.');
                  } catch (err) {
                    setFeedback(
                      err instanceof Error
                        ? err.message
                        : 'Please connect your Firebase Admin session above to save posts.'
                    );
                  } finally {
                    setBusy(false);
                  }
                }}
                className="px-4 py-2.5 rounded-lg bg-[#078B4C] text-white text-xs font-semibold whitespace-nowrap"
              >
                {busy ? 'Saving...' : 'Seed Starter Catalog to Firestore'}
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { label: 'Published Posts', value: publishedCount },
              { label: 'Total Resources', value: allPosts.length },
              { label: 'Total Requests', value: requests.length },
              { label: 'Pending Requests', value: pendingReqCount },
              { label: 'Completed Requests', value: completedReqCount },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5"
              >
                <p className="text-xs text-slate-500 dark:text-slate-400">{kpi.label}</p>
                <p className="text-3xl font-bold font-mono tabular-nums text-[#06285D] dark:text-white mt-1">
                  {kpi.value}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
              <h2 className="text-base font-bold text-[#06285D] dark:text-white">
                Recent Missing Resource Requests
              </h2>
              {requests.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No student missing-resource requests recorded yet.
                </p>
              ) : (
                <ul className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                  {requests.slice(0, 5).map((r) => (
                    <li key={r.id} className="py-2.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold truncate">{r.requestedResource}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {r.degreeProgram} · {r.semester} · {r.emailStatus}
                        </p>
                      </div>
                      <span className="text-xs font-mono uppercase text-[#06285D] dark:text-[#FFC928]">
                        {r.status}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
              <h2 className="text-base font-bold text-[#06285D] dark:text-white">
                Recent Content Updates
              </h2>
              {allPosts.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No Firestore posts created yet. Use Content & Hierarchy or the seed button above.
                </p>
              ) : (
                <ul className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                  {allPosts.slice(0, 5).map((p) => (
                    <li key={p.id} className="py-2.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold truncate">{p.title}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {CATEGORY_LABELS[p.category]} · {p.semester}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => startEditPost(p)}
                        className="text-xs font-semibold text-[#078B4C] hover:underline shrink-0"
                      >
                        Edit
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* CONTENT & TAXONOMY TAB */}
      {tab === 'content' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleSavePost}
              className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#06285D] dark:text-white">
                  {editingId ? 'Edit Academic Post' : 'Publish New Academic Post'}
                </h2>
                {editingId && (
                  <button
                    type="button"
                    onClick={() => setEditingId(undefined)}
                    className="text-xs text-slate-500 hover:underline"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  value={postForm.title}
                  onChange={(e) =>
                    setPostForm({
                      ...postForm,
                      title: e.target.value,
                      slug: editingId
                        ? postForm.slug
                        : e.target.value
                            .toLowerCase()
                            .replace(/[^a-z0-9]+/g, '-')
                            .replace(/^-|-$/g, ''),
                    })
                  }
                  placeholder="Post Title *"
                  className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm sm:col-span-2"
                />
                <input
                  required
                  value={postForm.slug}
                  onChange={(e) => setPostForm({ ...postForm, slug: e.target.value })}
                  placeholder="URL Slug (e.g., bs-economics-notes)"
                  className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
                />
                <select
                  value={postForm.category}
                  onChange={(e) =>
                    setPostForm({
                      ...postForm,
                      category: e.target.value as ResourceCategory,
                    })
                  }
                  className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
                >
                  <option value="notes">Quality Notes</option>
                  <option value="past_papers">Past Papers</option>
                  <option value="results">Results & Updates</option>
                  <option value="scholarships">Scholarships</option>
                  <option value="admissions">Admissions</option>
                </select>
                <input
                  required
                  value={postForm.department}
                  onChange={(e) =>
                    setPostForm({ ...postForm, department: e.target.value })
                  }
                  placeholder="Department (e.g., Economics) *"
                  className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
                />
                <input
                  required
                  value={postForm.degreeProgram}
                  onChange={(e) =>
                    setPostForm({ ...postForm, degreeProgram: e.target.value })
                  }
                  placeholder="Degree Program (e.g., BS Economics) *"
                  className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
                />
                <select
                  value={postForm.semester}
                  onChange={(e) =>
                    setPostForm({ ...postForm, semester: e.target.value })
                  }
                  className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
                >
                  {GCUF_SEMESTERS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <input
                  value={postForm.academicYear}
                  onChange={(e) =>
                    setPostForm({ ...postForm, academicYear: e.target.value })
                  }
                  placeholder="Academic Year (e.g., 2025-2026)"
                  className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
                />
                <input
                  value={postForm.sourceReference}
                  onChange={(e) =>
                    setPostForm({ ...postForm, sourceReference: e.target.value })
                  }
                  placeholder="Academic Source / Reference"
                  className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
                />
                <input
                  value={postForm.authorName}
                  onChange={(e) =>
                    setPostForm({ ...postForm, authorName: e.target.value })
                  }
                  placeholder="Author / Editorial Attribution"
                  className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
                />
              </div>

              <input
                required
                minLength={10}
                value={postForm.description}
                onChange={(e) =>
                  setPostForm({ ...postForm, description: e.target.value })
                }
                placeholder="Short Description (10–500 chars) *"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
              />

              <textarea
                required
                minLength={20}
                rows={6}
                value={postForm.content}
                onChange={(e) => setPostForm({ ...postForm, content: e.target.value })}
                placeholder="Main Academic Content (minimum 20 characters) *"
                className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
              />

              <div className="space-y-3">
                <input
                  value={postForm.pdfUrl}
                  onChange={(e) => setPostForm({ ...postForm, pdfUrl: e.target.value })}
                  placeholder="PDF Attachment URL (https://...)"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
                />

                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F4F8FF]/60 dark:bg-slate-800/40 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#06285D] dark:text-slate-200">
                      Post Cover Picture (Upload from Device, Paste URL, or Choose Preset)
                    </span>
                    <label className="px-3 py-1.5 rounded-lg bg-[#078B4C] hover:bg-[#06723e] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{imageUploading ? 'Uploading...' : 'Upload Picture'}</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        disabled={imageUploading}
                        className="sr-only"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          if (!file) return;
                          setImageUploading(true);
                          setFeedback(null);
                          try {
                            const url = await uploadPostImage(file);
                            setPostForm((prev) => ({ ...prev, thumbnailUrl: url }));
                            setFeedback('Post picture uploaded successfully.');
                          } catch (err) {
                            setFeedback(
                              err instanceof Error
                                ? err.message
                                : 'Could not upload post picture.'
                            );
                          } finally {
                            setImageUploading(false);
                          }
                        }}
                      />
                    </label>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                    {postForm.thumbnailUrl && (
                      <img
                        src={postForm.thumbnailUrl}
                        alt="Post cover preview"
                        className="w-24 h-16 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0 bg-white dark:bg-slate-900"
                      />
                    )}
                    <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        value={postForm.thumbnailUrl}
                        onChange={(e) =>
                          setPostForm({ ...postForm, thumbnailUrl: e.target.value })
                        }
                        placeholder="Custom Picture URL (https://... or /uploads/...)"
                        className="h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                      />
                      <select
                        value={
                          ASSET_THUMBNAILS.some((a) => a.url === postForm.thumbnailUrl)
                            ? postForm.thumbnailUrl
                            : ''
                        }
                        onChange={(e) => {
                          if (e.target.value) {
                            setPostForm({ ...postForm, thumbnailUrl: e.target.value });
                          }
                        }}
                        aria-label="Select preset thumbnail image"
                        className="h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                      >
                        <option value="">Or pick a preset campus photo...</option>
                        {ASSET_THUMBNAILS.map((a) => (
                          <option key={a.url} value={a.url}>
                            {a.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Per-Post SEO, AEO & GEO Optimization Panel */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F4F8FF]/70 dark:bg-slate-800/40 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-[#06285D] dark:text-[#FFC928]">
                      SEO · AEO · GEO Optimizer
                    </h3>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300">
                      Readiness Score: <strong className="font-mono">{seoReadinessScore}%</strong> (Search Engines, Featured Snippets & Generative AI Citations)
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={seoGenerating}
                    onClick={handleAutoGenerateSeo}
                    className="px-3 py-1.5 rounded-lg bg-[#06285D] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#031B43] disabled:opacity-60"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#FFC928]" />
                    <span>{seoGenerating ? 'Generating...' : 'Auto-Generate SEO/AEO/GEO'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    value={postForm.seoTitle}
                    onChange={(e) => setPostForm({ ...postForm, seoTitle: e.target.value })}
                    placeholder="SEO Meta Title (35–60 chars)"
                    className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                  />
                  <input
                    value={postForm.focusKeyword}
                    onChange={(e) => setPostForm({ ...postForm, focusKeyword: e.target.value })}
                    placeholder="Focus Keyword (e.g., GCUF BS Economics Notes)"
                    className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                  />
                </div>

                <input
                  value={postForm.metaDescription}
                  onChange={(e) =>
                    setPostForm({ ...postForm, metaDescription: e.target.value })
                  }
                  placeholder="SEO Meta Description (120–160 chars)"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                />

                <textarea
                  rows={2}
                  value={postForm.directAnswer}
                  onChange={(e) => setPostForm({ ...postForm, directAnswer: e.target.value })}
                  placeholder="AEO Quick Academic Answer (40–60 word direct summary for Featured Snippets & Voice Search)"
                  className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                />

                <textarea
                  rows={3}
                  value={postForm.keyTakeawaysText}
                  onChange={(e) =>
                    setPostForm({ ...postForm, keyTakeawaysText: e.target.value })
                  }
                  placeholder="GEO Key Takeaways (one factual highlight per line)"
                  className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    value={postForm.entityTagsText}
                    onChange={(e) =>
                      setPostForm({ ...postForm, entityTagsText: e.target.value })
                    }
                    placeholder="GEO Entity Tags (comma-separated, e.g., GCUF, BSCS)"
                    className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                  />
                  <input
                    value={postForm.keywordsText}
                    onChange={(e) =>
                      setPostForm({ ...postForm, keywordsText: e.target.value })
                    }
                    placeholder="SEO Keywords (comma-separated, up to 15)"
                    className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                  />
                </div>

                {/* AEO FAQ Builder */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      AEO Frequently Asked Questions ({postForm.faqs.length}/8)
                    </span>
                    {postForm.faqs.length < 8 && (
                      <button
                        type="button"
                        onClick={() =>
                          setPostForm((prev) => ({
                            ...prev,
                            faqs: [...prev.faqs, { question: '', answer: '' }],
                          }))
                        }
                        className="text-xs font-semibold text-[#078B4C] hover:underline inline-flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add FAQ
                      </button>
                    )}
                  </div>
                  {postForm.faqs.map((faq, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 space-y-2"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          value={faq.question}
                          onChange={(e) => {
                            const updated = [...postForm.faqs];
                            updated[idx] = { ...updated[idx], question: e.target.value };
                            setPostForm({ ...postForm, faqs: updated });
                          }}
                          placeholder={`Question ${idx + 1}`}
                          className="flex-1 h-9 px-2.5 rounded border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setPostForm((prev) => ({
                              ...prev,
                              faqs: prev.faqs.filter((_, i) => i !== idx),
                            }))
                          }
                          className="text-xs text-red-600 hover:underline px-1"
                        >
                          Remove
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={faq.answer}
                        onChange={(e) => {
                          const updated = [...postForm.faqs];
                          updated[idx] = { ...updated[idx], answer: e.target.value };
                          setPostForm({ ...postForm, faqs: updated });
                        }}
                        placeholder={`Concise Answer ${idx + 1}`}
                        className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="inline-flex items-center gap-2 text-sm font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={postForm.isPublished}
                    onChange={(e) =>
                      setPostForm({ ...postForm, isPublished: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#078B4C]"
                  />
                  <span>Publish immediately & index in AI Chatbot</span>
                </label>

                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2.5 rounded-lg bg-[#078B4C] text-white text-sm font-semibold hover:opacity-95 disabled:opacity-60"
                >
                  {busy ? 'Saving...' : editingId ? 'Update Post' : 'Publish Post'}
                </button>
              </div>
            </form>

            {/* Existing Posts List */}
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4 max-h-[760px] overflow-y-auto">
              <h2 className="text-lg font-bold text-[#06285D] dark:text-white">
                Published & Draft Posts ({allPosts.length})
              </h2>
              {allPosts.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No posts saved in Firestore yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {allPosts.map((p) => (
                    <div
                      key={p.id}
                      className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-bold text-[#06285D] dark:text-white leading-snug">
                          {p.title}
                        </h3>
                        <span className="text-[11px] font-mono text-slate-500 shrink-0">
                          {p.isPublished ? 'Published' : 'Draft'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {CATEGORY_LABELS[p.category]} · {p.degreeProgram} · {p.semester}
                      </p>
                      <div className="flex items-center gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => startEditPost(p)}
                          className="text-xs font-semibold text-[#06285D] dark:text-[#FFC928] inline-flex items-center gap-1"
                        >
                          <Edit3 className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await removePost(p.id);
                            setFeedback('Post deleted and removed from AI search index.');
                          }}
                          className="text-xs font-semibold text-red-600 inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Academic Taxonomy Management */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#06285D] dark:text-white">
              Manage Departments, Degree Programs & Semesters
            </h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!taxForm.name.trim()) return;
                try {
                  await addTaxonomyItem(taxForm);
                  setTaxForm({ ...taxForm, name: '', code: '' });
                  setFeedback('Academic taxonomy item added.');
                } catch (err) {
                  setFeedback(
                    err instanceof Error ? err.message : 'Unable to add taxonomy item.'
                  );
                }
              }}
              className="grid grid-cols-1 sm:grid-cols-5 gap-3"
            >
              <select
                value={taxForm.type}
                onChange={(e) =>
                  setTaxForm({
                    ...taxForm,
                    type: e.target.value as 'department' | 'program' | 'semester',
                  })
                }
                className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
              >
                <option value="department">Department</option>
                <option value="program">Degree Program</option>
                <option value="semester">Semester</option>
              </select>
              <input
                required
                value={taxForm.name}
                onChange={(e) => setTaxForm({ ...taxForm, name: e.target.value })}
                placeholder="Name (e.g., Economics, BS CS)"
                className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm sm:col-span-2"
              />
              <input
                value={taxForm.code}
                onChange={(e) => setTaxForm({ ...taxForm, code: e.target.value })}
                placeholder="Code (Optional)"
                className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
              />
              <button
                type="submit"
                className="h-10 rounded-lg bg-[#06285D] text-white text-sm font-semibold inline-flex items-center justify-center gap-1"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </form>

            {taxonomy.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
                {taxonomy.map((t) => (
                  <div
                    key={t.id}
                    className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="uppercase text-[10px] text-[#078B4C] font-semibold">
                        {t.type}
                      </span>
                      <p className="font-semibold text-slate-900 dark:text-white">{t.name}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeTaxonomyItem(t.id)}
                      className="text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MISSING RESOURCE REQUESTS TAB */}
      {tab === 'requests' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-[#06285D] dark:text-white">
              Missing Resource Requests ({filteredRequests.length})
            </h2>
            <button
              type="button"
              onClick={exportRequestsCsv}
              className="px-4 py-2 rounded-lg bg-[#06285D] text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" /> Export CSV
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              type="search"
              value={reqSearch}
              onChange={(e) => setReqSearch(e.target.value)}
              placeholder="Search resource, ID, or email..."
              className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
            />
            <select
              value={reqDeptFilter}
              onChange={(e) => setReqDeptFilter(e.target.value)}
              className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
            >
              <option value="all">All Departments</option>
              {reqDepartments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <select
              value={reqSemFilter}
              onChange={(e) => setReqSemFilter(e.target.value)}
              className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
            >
              <option value="all">All Semesters</option>
              {GCUF_SEMESTERS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <select
              value={reqTypeFilter}
              onChange={(e) => setReqTypeFilter(e.target.value)}
              className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
            >
              <option value="all">All Resource Types</option>
              <option value="notes">Notes</option>
              <option value="past_papers">Past Papers</option>
              <option value="results">Results</option>
              <option value="scholarships">Scholarships</option>
              <option value="admissions">Admissions</option>
            </select>
          </div>

          {filteredRequests.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
              No matching requests found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-2.5 pr-3">Request ID</th>
                    <th className="py-2.5 pr-3">Requested Resource</th>
                    <th className="py-2.5 pr-3">Dept / Program / Sem</th>
                    <th className="py-2.5 pr-3">Student Email</th>
                    <th className="py-2.5 pr-3">Email Alert</th>
                    <th className="py-2.5 pr-3">Status</th>
                    <th className="py-2.5 pr-3">Link Fulfilled Post</th>
                    <th className="py-2.5">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {filteredRequests.map((r) => (
                    <tr key={r.id}>
                      <td className="py-3 pr-3 font-mono whitespace-nowrap">{r.requestCode}</td>
                      <td className="py-3 pr-3">
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {r.requestedResource}
                        </p>
                        <span className="text-[11px] text-slate-500">
                          {CATEGORY_LABELS[r.resourceType]}
                          {r.isDuplicate ? ' · Duplicate' : ''}
                        </span>
                      </td>
                      <td className="py-3 pr-3">
                        {r.department} · {r.degreeProgram} · {r.semester}
                      </td>
                      <td className="py-3 pr-3">{r.studentEmail || 'Not provided'}</td>
                      <td className="py-3 pr-3">
                        <span className="font-mono">{r.emailStatus}</span>
                        {r.emailStatus === 'failed' && (
                          <button
                            type="button"
                            onClick={() => retryMissingRequestEmail(r)}
                            className="ml-2 text-[#06285D] dark:text-[#FFC928] underline inline-flex items-center gap-1"
                          >
                            <RefreshCw className="w-3 h-3" /> Retry
                          </button>
                        )}
                      </td>
                      <td className="py-3 pr-3">
                        <select
                          value={r.status}
                          onChange={(e) =>
                            updateMissingRequestStatus(
                              r.id,
                              e.target.value as RequestStatus,
                              r.fulfilledPostId
                            )
                          }
                          className="h-8 px-2 rounded border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800"
                        >
                          <option value="pending">Pending</option>
                          <option value="in_progress">In Progress</option>
                          <option value="completed">Completed</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </td>
                      <td className="py-3 pr-3">
                        <select
                          value={r.fulfilledPostId || ''}
                          onChange={(e) =>
                            updateMissingRequestStatus(
                              r.id,
                              e.target.value ? 'completed' : r.status,
                              e.target.value
                            )
                          }
                          className="h-8 px-2 rounded border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 max-w-[160px]"
                        >
                          <option value="">None linked</option>
                          {allPosts.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.title.slice(0, 38)}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3">
                        <button
                          type="button"
                          onClick={() => deleteMissingRequest(r.id)}
                          className="text-red-600 hover:underline"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* WEBSITE SETTINGS TAB */}
      {tab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await saveSiteSettings(siteForm);
                setFeedback('Public website branding and social URLs saved.');
              } catch (err) {
                setFeedback(
                  err instanceof Error
                    ? err.message
                    : 'Please connect your Firebase Admin session above to save public settings.'
                );
              }
            }}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
          >
            <h2 className="text-lg font-bold text-[#06285D] dark:text-white">
              Branding, Social Links & Homepage Content
            </h2>
            <label className="block text-xs font-semibold">
              Website Name
              <input
                required
                value={siteForm.siteName}
                onChange={(e) => setSiteForm({ ...siteForm, siteName: e.target.value })}
                className="mt-1 w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm font-normal"
              />
            </label>
            <label className="block text-xs font-semibold">
              Tagline
              <input
                value={siteForm.tagline}
                onChange={(e) => setSiteForm({ ...siteForm, tagline: e.target.value })}
                className="mt-1 w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm font-normal"
              />
            </label>
            <label className="block text-xs font-semibold">
              Custom Logo URL (Leave blank to use default GCUF Knowledge Tree emblem)
              <input
                value={siteForm.logoUrl || ''}
                onChange={(e) => setSiteForm({ ...siteForm, logoUrl: e.target.value })}
                placeholder="/assets/aistudio/Gemini_Generated_Image_ku42niku42niku42_0ab131f7.png"
                className="mt-1 w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm font-normal"
              />
            </label>
            <label className="block text-xs font-semibold">
              Hero Campus Photograph URL
              <input
                value={siteForm.heroImageUrl || ''}
                onChange={(e) =>
                  setSiteForm({ ...siteForm, heroImageUrl: e.target.value })
                }
                className="mt-1 w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm font-normal"
              />
            </label>
            <label className="block text-xs font-semibold">
              WhatsApp Channel URL
              <input
                value={siteForm.whatsappChannelUrl}
                onChange={(e) =>
                  setSiteForm({ ...siteForm, whatsappChannelUrl: e.target.value })
                }
                placeholder="https://whatsapp.com/channel/..."
                className="mt-1 w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm font-normal"
              />
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="block text-xs font-semibold">
                Facebook URL
                <input
                  value={siteForm.facebookUrl}
                  onChange={(e) =>
                    setSiteForm({ ...siteForm, facebookUrl: e.target.value })
                  }
                  className="mt-1 w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm font-normal"
                />
              </label>
              <label className="block text-xs font-semibold">
                YouTube URL
                <input
                  value={siteForm.youtubeUrl}
                  onChange={(e) =>
                    setSiteForm({ ...siteForm, youtubeUrl: e.target.value })
                  }
                  className="mt-1 w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm font-normal"
                />
              </label>
              <label className="block text-xs font-semibold">
                Telegram URL
                <input
                  value={siteForm.telegramUrl}
                  onChange={(e) =>
                    setSiteForm({ ...siteForm, telegramUrl: e.target.value })
                  }
                  className="mt-1 w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm font-normal"
                />
              </label>
            </div>
            <label className="block text-xs font-semibold">
              Hero Headline
              <input
                value={siteForm.heroTitle}
                onChange={(e) => setSiteForm({ ...siteForm, heroTitle: e.target.value })}
                className="mt-1 w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm font-normal"
              />
            </label>
            <label className="block text-xs font-semibold">
              Hero Subtitle
              <input
                value={siteForm.heroSubtitle}
                onChange={(e) =>
                  setSiteForm({ ...siteForm, heroSubtitle: e.target.value })
                }
                className="mt-1 w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm font-normal"
              />
            </label>
            <label className="block text-xs font-semibold">
              Hero Description
              <textarea
                rows={2}
                value={siteForm.heroDescription}
                onChange={(e) =>
                  setSiteForm({ ...siteForm, heroDescription: e.target.value })
                }
                className="mt-1 w-full p-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm font-normal"
              />
            </label>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#06285D] text-white text-sm font-semibold"
            >
              Save Public Settings
            </button>
          </form>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await savePrivateSettings(privForm);
                setFeedback('Administrator notification email & delivery mode saved.');
              } catch (err) {
                setFeedback(
                  err instanceof Error
                    ? err.message
                    : 'Unable to save notification settings.'
                );
              }
            }}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4 h-fit"
          >
            <h2 className="text-lg font-bold text-[#06285D] dark:text-white">
              Missing Resource Email Notifications
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Configure the administrator email address that receives automatic notifications whenever a student requests an unavailable resource. Server credentials (`RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and `GEMINI_API_KEY`) are managed securely via server environment secrets.
            </p>
            <label className="block text-xs font-semibold">
              Administrator Notification Email
              <input
                type="email"
                required
                value={privForm.adminNotificationEmail}
                onChange={(e) =>
                  setPrivForm({ ...privForm, adminNotificationEmail: e.target.value })
                }
                placeholder="admin@yourdomain.com"
                className="mt-1 w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm font-normal"
              />
            </label>
            <label className="block text-xs font-semibold">
              Email Notification Schedule
              <select
                value={privForm.emailNotificationMode}
                onChange={(e) =>
                  setPrivForm({
                    ...privForm,
                    emailNotificationMode: e.target.value as
                      | 'immediate'
                      | 'daily_summary'
                      | 'both',
                  })
                }
                className="mt-1 w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm font-normal"
              >
                <option value="immediate">Immediate Email Notification</option>
                <option value="daily_summary">Daily Summary Queue</option>
                <option value="both">Immediate + Daily Summary</option>
              </select>
            </label>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#078B4C] text-white text-sm font-semibold"
            >
              Save Notification Settings
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
