import { BookOpen, ArrowRight } from 'lucide-react';
import { CATEGORY_LABELS, type AcademicPost } from '../types/academic.ts';
import type { PageRoute } from './Header.tsx';

export function PostCard({
  post,
  onNavigate,
}: {
  post: AcademicPost;
  onNavigate: (route: PageRoute) => void;
}) {
  return (
    <article className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5">
      <div className="aspect-[4/3] w-full bg-gradient-to-br from-[#06285D]/10 to-[#078B4C]/10 dark:from-slate-800 dark:to-slate-900 overflow-hidden">
        {post.thumbnailUrl ? (
          <img
            src={post.thumbnailUrl}
            alt={post.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center">
            <BookOpen className="w-8 h-8 text-[#06285D] dark:text-[#FFC928] mb-2" />
            <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
              {post.degreeProgram || CATEGORY_LABELS[post.category]}
            </span>
          </div>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#078B4C] dark:text-emerald-400">
          <span>{CATEGORY_LABELS[post.category]}</span>
          {post.semester && (
            <>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span className="text-slate-500 dark:text-slate-400">{post.semester}</span>
            </>
          )}
          {post.publishedAt && (
            <>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span className="text-slate-500 dark:text-slate-400">{post.publishedAt}</span>
            </>
          )}
        </div>

        <h3 className="text-base font-bold text-[#06285D] dark:text-white mt-2 leading-snug line-clamp-2">
          {post.title}
        </h3>

        <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 line-clamp-2 flex-1">
          {post.description}
        </p>

        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
          <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
            {post.degreeProgram || post.department}
          </span>
          <button
            type="button"
            onClick={() => onNavigate({ view: 'post', slug: post.slug })}
            className="text-xs font-semibold text-[#06285D] dark:text-[#FFC928] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <span>Read More</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}
