import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInAnonymously,
  GoogleAuthProvider,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  deleteDoc,
  where,
} from 'firebase/firestore';
import { ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage';
import {
  auth,
  db,
  storage,
  handleFirestoreError,
  OperationType,
  testConnection,
} from '../lib/firebase.ts';
import { sha256Hex } from '../lib/searchEngine.ts';
import {
  DEFAULT_SITE_SETTINGS,
  INITIAL_SEED_POSTS,
  type AcademicPost,
  type EmailDeliveryStatus,
  type MissingResourceRequest,
  type PostFaqItem,
  type PrivateSettings,
  type RequestStatus,
  type ResourceCategory,
  type SiteSettings,
  type TaxonomyItem,
} from '../types/academic.ts';

interface GeneratedSeoPayload {
  seoTitle: string;
  metaDescription: string;
  focusKeyword: string;
  directAnswer: string;
  keyTakeaways: string[];
  faqs: PostFaqItem[];
  entityTags: string[];
  keywords: string[];
}

const ADMIN_EMAIL = 'saqlainriaz240@gmail.com';

interface MissingRequestInput {
  requestedResource: string;
  department: string;
  degreeProgram: string;
  semester: string;
  resourceType: ResourceCategory;
  studentEmail?: string;
  honeypot?: string;
}

interface MissingRequestResult {
  ok: boolean;
  requestCode?: string;
  emailStatus?: EmailDeliveryStatus;
  message: string;
}

interface PortalContextValue {
  posts: AcademicPost[];
  allPosts: AcademicPost[];
  taxonomy: TaxonomyItem[];
  siteSettings: SiteSettings;
  privateSettings: PrivateSettings;
  requests: MissingResourceRequest[];
  loadingPosts: boolean;
  usingStarterCatalog: boolean;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  isFirebaseAdmin: boolean;
  adminUsername: string | null;
  adminAuthStatus: { envConfigured: boolean; claimed: boolean; loaded: boolean };
  darkMode: boolean;
  toggleDarkMode: () => void;
  signInWithGoogle: () => Promise<void>;
  signInWithEmailPassword: (email: string, password: string) => Promise<void>;
  claimAdminCredentials: (username: string, password: string) => Promise<void>;
  loginWithCredentials: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshPosts: () => Promise<void>;
  refreshAdminData: () => Promise<void>;
  seedStarterPosts: () => Promise<void>;
  savePost: (post: Omit<AcademicPost, 'id' | 'authorUid'>, existingId?: string) => Promise<void>;
  removePost: (id: string) => Promise<void>;
  addTaxonomyItem: (item: Omit<TaxonomyItem, 'id'>) => Promise<void>;
  removeTaxonomyItem: (id: string) => Promise<void>;
  saveSiteSettings: (settings: SiteSettings) => Promise<void>;
  savePrivateSettings: (settings: PrivateSettings) => Promise<void>;
  submitMissingRequest: (input: MissingRequestInput) => Promise<MissingRequestResult>;
  updateMissingRequestStatus: (
    id: string,
    status: RequestStatus,
    fulfilledPostId?: string
  ) => Promise<void>;
  retryMissingRequestEmail: (req: MissingResourceRequest) => Promise<void>;
  deleteMissingRequest: (id: string) => Promise<void>;
  generatePostSeo: (input: {
    title: string;
    category: ResourceCategory;
    department: string;
    degreeProgram: string;
    semester: string;
    description: string;
    content: string;
  }) => Promise<GeneratedSeoPayload>;
  uploadPostImage: (file: File) => Promise<string>;
}

const PortalContext = createContext<PortalContextValue | null>(null);

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const [posts, setPosts] = useState<AcademicPost[]>([]);
  const [allPosts, setAllPosts] = useState<AcademicPost[]>([]);
  const [taxonomy, setTaxonomy] = useState<TaxonomyItem[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [privateSettings, setPrivateSettings] = useState<PrivateSettings>({
    adminNotificationEmail: '',
    emailNotificationMode: 'immediate',
  });
  const [requests, setRequests] = useState<MissingResourceRequest[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [usingStarterCatalog, setUsingStarterCatalog] = useState(false);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isFirebaseAdmin, setIsFirebaseAdmin] = useState(false);
  const [adminToken, setAdminToken] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return sessionStorage.getItem('gcuf_admin_token');
  });
  const [adminUsername, setAdminUsername] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return sessionStorage.getItem('gcuf_admin_user');
  });
  const [adminAuthStatus, setAdminAuthStatus] = useState({
    envConfigured: false,
    claimed: false,
    loaded: false,
  });

  const isAdmin = Boolean(adminToken) || isFirebaseAdmin;
  const googlePopupInFlightRef = useRef(false);

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('gcuf_theme') === 'dark';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('gcuf_theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => !prev);
  }, []);

  const refreshPosts = useCallback(async () => {
    setLoadingPosts(true);
    try {
      const q = query(
        collection(db, 'posts'),
        where('isPublished', '==', true),
        limit(100)
      );
      const snap = await getDocs(q);
      if (snap.empty) {
        const seeded = INITIAL_SEED_POSTS.map((item, idx) => ({
          ...item,
          id: `starter-${idx + 1}`,
          authorUid: 'system-starter',
        }));
        setPosts(seeded);
        setUsingStarterCatalog(true);
      } else {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<AcademicPost, 'id'>),
        }));
        list.sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''));
        setPosts(list);
        setUsingStarterCatalog(false);
      }
    } catch (error) {
      console.error('Error loading published posts:', error);
      const seeded = INITIAL_SEED_POSTS.map((item, idx) => ({
        ...item,
        id: `starter-${idx + 1}`,
        authorUid: 'system-starter',
      }));
      setPosts(seeded);
      setUsingStarterCatalog(true);
    } finally {
      setLoadingPosts(false);
    }
  }, []);

  const loadPublicSettingsAndTaxonomy = useCallback(async () => {
    try {
      const [settingsSnap, taxSnap] = await Promise.all([
        getDoc(doc(db, 'settings', 'site')),
        getDocs(query(collection(db, 'taxonomy'), limit(100))),
      ]);
      if (settingsSnap.exists()) {
        const data = settingsSnap.data() as Partial<SiteSettings>;
        setSiteSettings({
          ...DEFAULT_SITE_SETTINGS,
          ...data,
          logoUrl: data.logoUrl?.trim() ? data.logoUrl : DEFAULT_SITE_SETTINGS.logoUrl,
          heroImageUrl: data.heroImageUrl?.trim()
            ? data.heroImageUrl
            : DEFAULT_SITE_SETTINGS.heroImageUrl,
          whatsappChannelUrl: data.whatsappChannelUrl?.trim()
            ? data.whatsappChannelUrl
            : DEFAULT_SITE_SETTINGS.whatsappChannelUrl,
        });
      }
      if (!taxSnap.empty) {
        setTaxonomy(
          taxSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TaxonomyItem, 'id'>) }))
        );
      }
    } catch (error) {
      console.error('Error loading public settings/taxonomy:', error);
    }
  }, []);

  const refreshAdminAuthStatus = useCallback(async () => {
    try {
      const savedToken =
        typeof window !== 'undefined' ? sessionStorage.getItem('gcuf_admin_token') : null;
      const [statusResp, verifyResp] = await Promise.all([
        fetch('/api/admin/auth-status'),
        savedToken
          ? fetch('/api/admin/verify-session', {
              headers: { Authorization: `Bearer ${savedToken}` },
            })
          : Promise.resolve(null),
      ]);

      if (verifyResp && verifyResp.ok) {
        const verifyData = (await verifyResp.json()) as { valid?: boolean; username?: string };
        if (!verifyData.valid) {
          sessionStorage.removeItem('gcuf_admin_token');
          sessionStorage.removeItem('gcuf_admin_user');
          setAdminToken(null);
          setAdminUsername(null);
        } else if (verifyData.username) {
          setAdminUsername(verifyData.username);
        }
      }

      if (statusResp.ok) {
        const data = (await statusResp.json()) as { envConfigured: boolean; claimed: boolean };
        setAdminAuthStatus({
          envConfigured: Boolean(data.envConfigured),
          claimed: Boolean(data.claimed),
          loaded: true,
        });
        return;
      }
    } catch (err) {
      console.error('Error checking admin auth status:', err);
    }
    setAdminAuthStatus((prev) => ({ ...prev, loaded: true }));
  }, []);

  const refreshAdminData = useCallback(async () => {
    if (!isAdmin) {
      setAllPosts((prev) => (prev.length > 0 ? prev : posts));
      return;
    }
    try {
      const [allPostsSnap, reqSnap, privSnap] = await Promise.all([
        getDocs(query(collection(db, 'posts'), limit(200))),
        getDocs(query(collection(db, 'missing_requests'), orderBy('createdAt', 'desc'), limit(200))),
        getDoc(doc(db, 'settings', 'private')),
      ]);
      const pList = allPostsSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<AcademicPost, 'id'>),
      }));
      pList.sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''));
      setAllPosts(pList);

      const rList = reqSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<MissingResourceRequest, 'id'>),
      }));
      setRequests(rList);

      if (privSnap.exists()) {
        setPrivateSettings(privSnap.data() as PrivateSettings);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'admin/data');
    }
  }, [isFirebaseAdmin, posts]);

  useEffect(() => {
    testConnection();
    refreshPosts();
    loadPublicSettingsAndTaxonomy();
    refreshAdminAuthStatus();

    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser && currentUser.emailVerified) {
        let adminMatch = currentUser.email === ADMIN_EMAIL;
        if (!adminMatch) {
          try {
            const adminDoc = await getDoc(doc(db, 'admins', currentUser.uid));
            adminMatch = adminDoc.exists();
          } catch {
            adminMatch = false;
          }
        }
        setIsFirebaseAdmin(adminMatch);
      } else {
        setIsFirebaseAdmin(false);
      }
      setAuthReady(true);
    });
    return unsub;
  }, [refreshPosts, loadPublicSettingsAndTaxonomy, refreshAdminAuthStatus]);

  useEffect(() => {
    if (authReady && isAdmin) {
      refreshAdminData();
    }
  }, [authReady, isAdmin, refreshAdminData]);

  const signInWithGoogle = useCallback(async () => {
    if (googlePopupInFlightRef.current) {
      return;
    }
    googlePopupInFlightRef.current = true;
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      await signInWithPopup(auth, provider);
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (code === 'auth/cancelled-popup-request') {
        throw new Error(
          'Google sign-in popup was cancelled before completing. Please click once and complete sign-in in the popup window.'
        );
      }
      if (code === 'auth/popup-closed-by-user') {
        throw new Error(
          'Google sign-in popup was closed before completing. Please try again.'
        );
      }
      if (code === 'auth/popup-blocked') {
        throw new Error(
          'The browser blocked the Google sign-in popup. Please allow popups for this site or sign in using Admin Username & Password.'
        );
      }
      throw err instanceof Error
        ? err
        : new Error('Unable to sign in with Google right now.');
    } finally {
      googlePopupInFlightRef.current = false;
    }
  }, []);

  const signInWithEmailPassword = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }, []);

  const claimAdminCredentials = useCallback(async (username: string, password: string) => {
    const resp = await fetch('/api/admin/claim', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: username.trim(), password }),
    });
    const data = (await resp.json()) as { token?: string; username?: string; error?: string };
    if (!resp.ok || !data.token) {
      throw new Error(data.error || 'Could not configure administrator credentials.');
    }
    const resolvedUser = data.username || username.trim();
    sessionStorage.setItem('gcuf_admin_token', data.token);
    sessionStorage.setItem('gcuf_admin_user', resolvedUser);
    setAdminToken(data.token);
    setAdminUsername(resolvedUser);
    setAdminAuthStatus((prev) => ({ ...prev, claimed: true, loaded: true }));

    try {
      await signInAnonymously(auth);
    } catch {
      // Optional Firebase Anonymous session sync
    }

    if (username.includes('@')) {
      try {
        await signInWithEmailAndPassword(auth, username.trim(), password);
      } catch {
        // Optional Firebase Email/Password session sync
      }
    }
  }, []);

  const loginWithCredentials = useCallback(async (username: string, password: string) => {
    const resp = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: username.trim(), password }),
    });
    const data = (await resp.json()) as { token?: string; username?: string; error?: string };
    if (!resp.ok || !data.token) {
      throw new Error(data.error || 'Invalid administrator username or password.');
    }
    const resolvedUser = data.username || username.trim();
    sessionStorage.setItem('gcuf_admin_token', data.token);
    sessionStorage.setItem('gcuf_admin_user', resolvedUser);
    setAdminToken(data.token);
    setAdminUsername(resolvedUser);

    try {
      await signInAnonymously(auth);
    } catch {
      // Optional Firebase Anonymous session sync
    }

    if (username.includes('@')) {
      try {
        await signInWithEmailAndPassword(auth, username.trim(), password);
      } catch {
        // Optional Firebase Email/Password session sync
      }
    }
  }, []);

  const logout = useCallback(async () => {
    sessionStorage.removeItem('gcuf_admin_token');
    sessionStorage.removeItem('gcuf_admin_user');
    setAdminToken(null);
    setAdminUsername(null);
    if (auth.currentUser) {
      await signOut(auth);
    }
    setIsFirebaseAdmin(false);
    setAllPosts([]);
    setRequests([]);
  }, []);

  const savePost = useCallback(
    async (post: Omit<AcademicPost, 'id' | 'authorUid'>, existingId?: string) => {
      if (!auth.currentUser) throw new Error('Authentication required');
      const cleanId =
        existingId ||
        post.slug
          .toLowerCase()
          .replace(/[^a-z0-9-]+/g, '-')
          .replace(/^-|-$/g, '')
          .slice(0, 120) ||
        `post-${Date.now()}`;

      const payload: Record<string, unknown> = {
        slug: post.slug,
        title: post.title,
        category: post.category,
        department: post.department || '',
        degreeProgram: post.degreeProgram || '',
        semester: post.semester || '',
        description: post.description,
        content: post.content,
        keywords: (post.keywords || []).slice(0, 15),
        isPublished: Boolean(post.isPublished),
        authorUid: auth.currentUser.uid,
        updatedAt: serverTimestamp(),
      };
      if (post.subject) payload.subject = post.subject;
      if (post.academicYear) payload.academicYear = post.academicYear;
      if (post.pdfUrl) payload.pdfUrl = post.pdfUrl;
      if (post.thumbnailUrl) payload.thumbnailUrl = post.thumbnailUrl;
      if (post.sourceReference) payload.sourceReference = post.sourceReference;
      if (post.authorName) payload.authorName = post.authorName;
      if (post.seoTitle) payload.seoTitle = post.seoTitle;
      if (post.metaDescription) payload.metaDescription = post.metaDescription;
      if (post.focusKeyword) payload.focusKeyword = post.focusKeyword;
      if (post.directAnswer) payload.directAnswer = post.directAnswer;
      if (post.keyTakeaways && post.keyTakeaways.length > 0) {
        payload.keyTakeaways = post.keyTakeaways.slice(0, 10);
      }
      if (post.faqs && post.faqs.length > 0) {
        payload.faqs = post.faqs
          .filter((f) => f.question.trim() && f.answer.trim())
          .slice(0, 8)
          .map((f) => ({ question: f.question.trim(), answer: f.answer.trim() }));
      }
      if (post.entityTags && post.entityTags.length > 0) {
        payload.entityTags = post.entityTags.slice(0, 10);
      }
      if (post.publishedAt || post.isPublished) {
        payload.publishedAt = post.publishedAt || new Date().toISOString().slice(0, 10);
      }

      try {
        if (existingId) {
          const { authorUid: _ignored, ...updateFields } = payload;
          await updateDoc(doc(db, 'posts', cleanId), updateFields);
        } else {
          payload.createdAt = serverTimestamp();
          await setDoc(doc(db, 'posts', cleanId), payload);
        }
        await Promise.all([refreshPosts(), refreshAdminData()]);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `posts/${cleanId}`);
      }
    },
    [refreshPosts, refreshAdminData]
  );

  const seedStarterPosts = useCallback(async () => {
    if (!auth.currentUser) throw new Error('Authentication required');
    for (const seed of INITIAL_SEED_POSTS) {
      await savePost(seed);
    }
  }, [savePost]);

  const removePost = useCallback(
    async (id: string) => {
      try {
        await deleteDoc(doc(db, 'posts', id));
        await Promise.all([refreshPosts(), refreshAdminData()]);
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `posts/${id}`);
      }
    },
    [refreshPosts, refreshAdminData]
  );

  const addTaxonomyItem = useCallback(
    async (item: Omit<TaxonomyItem, 'id'>) => {
      const id = `tax-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const payload: Record<string, unknown> = {
        type: item.type,
        name: item.name,
        createdAt: serverTimestamp(),
      };
      if (item.departmentName) payload.departmentName = item.departmentName;
      if (item.programName) payload.programName = item.programName;
      if (item.semesterLabel) payload.semesterLabel = item.semesterLabel;
      if (item.code) payload.code = item.code;

      try {
        await setDoc(doc(db, 'taxonomy', id), payload);
        await loadPublicSettingsAndTaxonomy();
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `taxonomy/${id}`);
      }
    },
    [loadPublicSettingsAndTaxonomy]
  );

  const removeTaxonomyItem = useCallback(
    async (id: string) => {
      try {
        await deleteDoc(doc(db, 'taxonomy', id));
        await loadPublicSettingsAndTaxonomy();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `taxonomy/${id}`);
      }
    },
    [loadPublicSettingsAndTaxonomy]
  );

  const saveSiteSettings = useCallback(async (settings: SiteSettings) => {
    const payload: Record<string, unknown> = {
      siteName: settings.siteName,
      tagline: settings.tagline,
      heroTitle: settings.heroTitle,
      heroSubtitle: settings.heroSubtitle,
      heroDescription: settings.heroDescription,
      whatsappChannelUrl: settings.whatsappChannelUrl || '',
      facebookUrl: settings.facebookUrl || '',
      youtubeUrl: settings.youtubeUrl || '',
      telegramUrl: settings.telegramUrl || '',
      updatedAt: serverTimestamp(),
    };
    if (settings.logoUrl) payload.logoUrl = settings.logoUrl;
    if (settings.heroImageUrl) payload.heroImageUrl = settings.heroImageUrl;

    try {
      await setDoc(doc(db, 'settings', 'site'), payload);
      setSiteSettings(settings);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'settings/site');
    }
  }, []);

  const savePrivateSettings = useCallback(
    async (settings: PrivateSettings) => {
      if (!auth.currentUser && !adminToken) {
        throw new Error('Administrator authentication required');
      }
      try {
        let bearerToken = adminToken || '';
        if (auth.currentUser && isFirebaseAdmin) {
          await setDoc(doc(db, 'settings', 'private'), {
            adminNotificationEmail: settings.adminNotificationEmail,
            emailNotificationMode: settings.emailNotificationMode,
            updatedAt: serverTimestamp(),
          });
          bearerToken = await auth.currentUser.getIdToken();
        }
        const resp = await fetch('/api/admin/email-config', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${bearerToken}`,
          },
          body: JSON.stringify(settings),
        });
        if (!resp.ok) {
          const errJson = (await resp.json().catch(() => ({}))) as { error?: string };
          throw new Error(errJson.error || 'Failed to update email routing configuration.');
        }
        setPrivateSettings(settings);
      } catch (error) {
        if (auth.currentUser && isFirebaseAdmin) {
          handleFirestoreError(error, OperationType.WRITE, 'settings/private');
        } else {
          throw error;
        }
      }
    },
    [adminToken, isFirebaseAdmin]
  );

  const submitMissingRequest = useCallback(
    async (input: MissingRequestInput): Promise<MissingRequestResult> => {
      if (input.honeypot) {
        return { ok: false, message: 'Invalid submission.' };
      }

      const normalizedKey = [
        input.requestedResource.trim().toLowerCase().replace(/\s+/g, ' '),
        input.department.trim().toLowerCase(),
        input.degreeProgram.trim().toLowerCase(),
        input.semester.trim().toLowerCase(),
        input.resourceType,
      ].join('|');

      const fingerprint = (await sha256Hex(normalizedKey)).slice(0, 64);
      const requestCode = `REQ-${Date.now().toString(36).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;
      const requestId = `req_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

      let isDuplicate = false;
      try {
        const summaryRef = doc(db, 'request_summaries', fingerprint);
        const summarySnap = await getDoc(summaryRef);
        if (summarySnap.exists()) {
          const existingData = summarySnap.data() as { status: string; count: number };
          if (existingData.status === 'pending' || existingData.status === 'in_progress') {
            isDuplicate = true;
            await updateDoc(summaryRef, {
              count: (existingData.count || 1) + 1,
              updatedAt: serverTimestamp(),
            });
          }
        } else {
          await setDoc(summaryRef, {
            fingerprint,
            requestedResource: input.requestedResource.trim().slice(0, 200),
            resourceType: input.resourceType,
            count: 1,
            status: 'pending',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        console.warn('Duplicate summary check warning:', err);
      }

      // Attempt server email notification
      let emailStatus: EmailDeliveryStatus = isDuplicate ? 'suppressed_duplicate' : 'pending';
      let emailError: string | undefined;

      try {
        const resp = await fetch('/api/notify-missing-request', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            requestCode,
            requestedResource: input.requestedResource.trim(),
            department: input.department.trim(),
            degreeProgram: input.degreeProgram.trim(),
            semester: input.semester.trim(),
            resourceType: input.resourceType,
            studentEmail: input.studentEmail?.trim() || '',
            isDuplicate,
            honeypot: input.honeypot || '',
          }),
        });
        const mailJson = (await resp.json()) as {
          delivered?: boolean;
          emailStatus?: EmailDeliveryStatus;
          error?: string;
        };
        if (mailJson.emailStatus) {
          emailStatus = mailJson.emailStatus;
        }
        if (mailJson.error) {
          emailError = mailJson.error;
        }
      } catch {
        if (!isDuplicate) {
          emailStatus = 'failed';
          emailError = 'Could not reach email notification endpoint.';
        }
      }

      const record: Record<string, unknown> = {
        requestCode,
        requestedResource: input.requestedResource.trim(),
        department: input.department.trim(),
        degreeProgram: input.degreeProgram.trim(),
        semester: input.semester.trim(),
        resourceType: input.resourceType,
        fingerprint,
        isDuplicate,
        status: 'pending',
        emailStatus,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (input.studentEmail?.trim()) {
        record.studentEmail = input.studentEmail.trim();
      }
      if (emailError) {
        record.emailError = emailError.slice(0, 400);
      }

      try {
        await setDoc(doc(db, 'missing_requests', requestId), record);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `missing_requests/${requestId}`);
      }

      if (emailStatus === 'failed') {
        return {
          ok: true,
          requestCode,
          emailStatus,
          message:
            'Your request was saved to our database, though the automatic administrator email notification could not be sent right now and has been marked for retry.',
        };
      }

      return {
        ok: true,
        requestCode,
        emailStatus,
        message:
          'Your request has been submitted successfully. Thank you for helping us improve GCUF Knowledge Tree.',
      };
    },
    []
  );

  const updateMissingRequestStatus = useCallback(
    async (id: string, status: RequestStatus, fulfilledPostId?: string) => {
      const updatePayload: Record<string, unknown> = {
        status,
        updatedAt: serverTimestamp(),
      };
      if (fulfilledPostId) {
        updatePayload.fulfilledPostId = fulfilledPostId;
      }
      try {
        await updateDoc(doc(db, 'missing_requests', id), updatePayload);
        await refreshAdminData();
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `missing_requests/${id}`);
      }
    },
    [refreshAdminData]
  );

  const retryMissingRequestEmail = useCallback(
    async (reqItem: MissingResourceRequest) => {
      try {
        const resp = await fetch('/api/notify-missing-request', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            requestCode: reqItem.requestCode,
            requestedResource: reqItem.requestedResource,
            department: reqItem.department,
            degreeProgram: reqItem.degreeProgram,
            semester: reqItem.semester,
            resourceType: reqItem.resourceType,
            studentEmail: reqItem.studentEmail || '',
            isDuplicate: false,
          }),
        });
        const mailJson = (await resp.json()) as {
          emailStatus?: EmailDeliveryStatus;
          error?: string;
        };
        await updateDoc(doc(db, 'missing_requests', reqItem.id), {
          emailStatus: mailJson.emailStatus || 'failed',
          emailError: mailJson.error ? mailJson.error.slice(0, 400) : '',
          updatedAt: serverTimestamp(),
        });
        await refreshAdminData();
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `missing_requests/${reqItem.id}`);
      }
    },
    [refreshAdminData]
  );

  const deleteMissingRequest = useCallback(
    async (id: string) => {
      try {
        await deleteDoc(doc(db, 'missing_requests', id));
        await refreshAdminData();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `missing_requests/${id}`);
      }
    },
    [refreshAdminData]
  );

  const generatePostSeo = useCallback(
    async (input: {
      title: string;
      category: ResourceCategory;
      department: string;
      degreeProgram: string;
      semester: string;
      description: string;
      content: string;
    }): Promise<GeneratedSeoPayload> => {
      let bearerToken = adminToken || '';
      if (!bearerToken && auth.currentUser) {
        bearerToken = await auth.currentUser.getIdToken();
      }
      if (!bearerToken) {
        throw new Error('Administrator authentication required to generate SEO metadata.');
      }
      const resp = await fetch('/api/admin/generate-seo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${bearerToken}`,
        },
        body: JSON.stringify(input),
      });
      const data = (await resp.json()) as Partial<GeneratedSeoPayload> & { error?: string };
      if (!resp.ok) {
        throw new Error(data.error || 'Could not generate SEO/AEO/GEO metadata.');
      }
      return {
        seoTitle: data.seoTitle || input.title,
        metaDescription: data.metaDescription || input.description,
        focusKeyword: data.focusKeyword || '',
        directAnswer: data.directAnswer || input.description,
        keyTakeaways: Array.isArray(data.keyTakeaways) ? data.keyTakeaways : [],
        faqs: Array.isArray(data.faqs) ? data.faqs : [],
        entityTags: Array.isArray(data.entityTags) ? data.entityTags : [],
        keywords: Array.isArray(data.keywords) ? data.keywords : [],
      };
    },
    [adminToken]
  );

  const uploadPostImage = useCallback(
    async (file: File): Promise<string> => {
      if (!/^image\/(jpeg|jpg|png|webp)$/i.test(file.type)) {
        throw new Error('Please choose a JPG, PNG, or WebP picture.');
      }
      if (file.size > 10 * 1024 * 1024) {
        throw new Error('Image must be 10 MB or smaller.');
      }

      const dataUrl: string = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Could not read the selected image.'));
        reader.onload = () => {
          const rawUrl = String(reader.result || '');
          const img = new Image();
          img.onerror = () => reject(new Error('Invalid image file.'));
          img.onload = () => {
            const maxDim = 1280;
            const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
            if (scale === 1 && file.size <= 450 * 1024) {
              resolve(rawUrl);
              return;
            }
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(img.width * scale));
            canvas.height = Math.max(1, Math.round(img.height * scale));
            const ctx = canvas.getContext('2d');
            if (!ctx) {
              resolve(rawUrl);
              return;
            }
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL('image/jpeg', 0.85));
          };
          img.src = rawUrl;
        };
        reader.readAsDataURL(file);
      });

      if (auth.currentUser && isFirebaseAdmin) {
        try {
          const blob = await (await fetch(dataUrl)).blob();
          const ext = blob.type === 'image/png' ? 'png' : blob.type === 'image/webp' ? 'webp' : 'jpg';
          const imgRef = storageRef(storage, `post-images/post-${Date.now()}.${ext}`);
          const uploadTask = uploadBytes(imgRef, blob, { contentType: blob.type || 'image/jpeg' });
          const timeoutTask = new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('Firebase Storage timeout')), 5000)
          );
          await Promise.race([uploadTask, timeoutTask]);
          const downloadUrl = await getDownloadURL(imgRef);
          if (downloadUrl && downloadUrl.length <= 500) {
            return downloadUrl;
          }
        } catch {
          // Fall back to server upload when Storage bucket rules aren't enabled yet
        }
      }

      let bearerToken = adminToken || '';
      if (!bearerToken && auth.currentUser) {
        bearerToken = await auth.currentUser.getIdToken();
      }
      if (!bearerToken) {
        throw new Error('Administrator sign-in is required to upload pictures.');
      }

      const resp = await fetch('/api/admin/upload-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${bearerToken}`,
        },
        body: JSON.stringify({ dataUrl }),
      });
      const result = (await resp.json()) as { url?: string; error?: string };
      if (!resp.ok || !result.url) {
        throw new Error(result.error || 'Could not upload picture.');
      }
      return result.url;
    },
    [adminToken, isFirebaseAdmin]
  );

  return (
    <PortalContext.Provider
      value={{
        posts,
        allPosts,
        taxonomy,
        siteSettings,
        privateSettings,
        requests,
        loadingPosts,
        usingStarterCatalog,
        user,
        authReady,
        isAdmin,
        isFirebaseAdmin,
        adminUsername,
        adminAuthStatus,
        darkMode,
        toggleDarkMode,
        signInWithGoogle,
        signInWithEmailPassword,
        claimAdminCredentials,
        loginWithCredentials,
        logout,
        refreshPosts,
        refreshAdminData,
        seedStarterPosts,
        savePost,
        removePost,
        addTaxonomyItem,
        removeTaxonomyItem,
        saveSiteSettings,
        savePrivateSettings,
        submitMissingRequest,
        updateMissingRequestStatus,
        retryMissingRequestEmail,
        deleteMissingRequest,
        generatePostSeo,
        uploadPostImage,
      }}
    >
      {children}
    </PortalContext.Provider>
  );
}

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used inside PortalProvider');
  return ctx;
}
