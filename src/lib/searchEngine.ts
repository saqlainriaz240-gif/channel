import type { AcademicPost, ResourceCategory } from '../types/academic.ts';

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const dp: number[] = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = i - 1;
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = dp[j];
      if (a[i - 1] === b[j - 1]) {
        dp[j] = prev;
      } else {
        dp[j] = 1 + Math.min(prev, dp[j], dp[j - 1]);
      }
      prev = temp;
    }
  }
  return dp[b.length];
}

function fuzzyTokenMatch(token: string, hayTokens: string[]): number {
  if (token.length < 3) {
    return hayTokens.some((h) => h === token || h.startsWith(token)) ? 1 : 0;
  }
  for (const h of hayTokens) {
    if (h === token) return 1;
    if (h.includes(token) || token.includes(h)) return 0.85;
    if (Math.abs(h.length - token.length) <= 2 && token.length >= 4) {
      const dist = levenshtein(token, h);
      if (dist <= 1) return 0.72;
      if (dist === 2 && token.length >= 6) return 0.55;
    }
  }
  return 0;
}

export interface SearchFilters {
  query?: string;
  category?: ResourceCategory | 'all';
  department?: string;
  degreeProgram?: string;
  semester?: string;
}

export interface RankedPost {
  post: AcademicPost;
  score: number;
}

const STOP_WORDS = new Set([
  'i', 'need', 'want', 'find', 'show', 'me', 'do', 'you', 'have', 'the', 'a', 'an', 'of', 'for', 'in', 'to', 'and', 'please', 'gcuf',
]);

export function searchAcademicPosts(
  posts: AcademicPost[],
  filters: SearchFilters
): RankedPost[] {
  const rawQuery = normalize(filters.query || '');
  const queryTokens = rawQuery
    .split(' ')
    .filter((t) => t.length > 0 && !STOP_WORDS.has(t));

  const filtered = posts.filter((post) => {
    if (!post.isPublished) return false;
    if (filters.category && filters.category !== 'all' && post.category !== filters.category) {
      return false;
    }
    if (
      filters.department &&
      filters.department !== 'all' &&
      normalize(post.department) !== normalize(filters.department)
    ) {
      return false;
    }
    if (
      filters.degreeProgram &&
      filters.degreeProgram !== 'all' &&
      normalize(post.degreeProgram) !== normalize(filters.degreeProgram)
    ) {
      return false;
    }
    if (
      filters.semester &&
      filters.semester !== 'all' &&
      normalize(post.semester) !== normalize(filters.semester) &&
      normalize(post.semester) !== 'all semesters'
    ) {
      return false;
    }
    return true;
  });

  if (queryTokens.length === 0) {
    return filtered.map((post) => ({ post, score: 1 }));
  }

  const ranked: RankedPost[] = [];

  for (const post of filtered) {
    const titleTokens = normalize(post.title).split(' ');
    const focusKwTokens = normalize(post.focusKeyword || post.subject || '').split(' ');
    const programTokens = normalize(post.degreeProgram).split(' ');
    const deptTokens = normalize(post.department).split(' ');
    const semTokens = normalize(post.semester).split(' ');
    const kwTokens = normalize([...(post.keywords || []), ...(post.entityTags || [])].join(' ')).split(' ');
    const descTokens = normalize(`${post.description} ${post.directAnswer || ''}`).split(' ');
    const contentTokens = normalize(`${post.content} ${(post.keyTakeaways || []).join(' ')}`).split(' ');
    const yearTokens = normalize(post.academicYear || '').split(' ');
    const catTokens = normalize(post.category.replace('_', ' ')).split(' ');

    let score = 0;
    let matchedTokens = 0;

    for (const token of queryTokens) {
      const wTitle = fuzzyTokenMatch(token, titleTokens) * 5;
      const wFocusKw = fuzzyTokenMatch(token, focusKwTokens) * 4.5;
      const wProgram = fuzzyTokenMatch(token, programTokens) * 3.5;
      const wSem = fuzzyTokenMatch(token, semTokens) * 3;
      const wDept = fuzzyTokenMatch(token, deptTokens) * 2.5;
      const wKw = fuzzyTokenMatch(token, kwTokens) * 3.5;
      const wCat = fuzzyTokenMatch(token, catTokens) * 2.5;
      const wYear = fuzzyTokenMatch(token, yearTokens) * 2;
      const wDesc = fuzzyTokenMatch(token, descTokens) * 1.5;
      const wContent = fuzzyTokenMatch(token, contentTokens) * 0.8;

      const best = Math.max(wTitle, wFocusKw, wProgram, wSem, wDept, wKw, wCat, wYear, wDesc, wContent);
      if (best > 0) {
        matchedTokens += 1;
        score += wTitle + wFocusKw + wProgram + wSem + wDept + wKw + wCat + wYear + wDesc + wContent;
      }
    }

    // Require meaningful overlap for multi-token queries
    const coverage = matchedTokens / queryTokens.length;
    if (coverage >= 0.45 && score > 0) {
      ranked.push({ post, score: score * (0.6 + 0.4 * coverage) });
    }
  }

  ranked.sort((a, b) => b.score - a.score);
  return ranked;
}

export async function sha256Hex(input: string): Promise<string> {
  const encoded = new TextEncoder().encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}
