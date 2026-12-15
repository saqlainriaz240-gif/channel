import React, { useState, useRef, useEffect } from 'react';
import {
  Bot,
  X,
  Send,
  ArrowUpRight,
  FileQuestion,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext.tsx';
import {
  CATEGORY_LABELS,
  GCUF_SEMESTERS,
  type AcademicPost,
  type ResourceCategory,
} from '../types/academic.ts';
import type { PageRoute } from './Header.tsx';

interface ChatMessage {
  id: string;
  role: 'bot' | 'user';
  text: string;
  matches?: AcademicPost[];
  showRequestForm?: boolean;
}

const WELCOME_MESSAGE =
  'Assalam-o-Alaikum! Welcome to GCUF Knowledge Tree. What academic resource are you looking for?';

export function ChatbotWidget({
  onNavigate,
}: {
  onNavigate: (route: PageRoute) => void;
}) {
  const { posts, submitMissingRequest } = usePortal();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 'welcome', role: 'bot', text: WELCOME_MESSAGE },
  ]);

  const [reqForm, setReqForm] = useState({
    requestedResource: '',
    department: '',
    degreeProgram: '',
    semester: '6th Semester',
    resourceType: 'notes' as ResourceCategory,
    studentEmail: '',
    honeypot: '',
  });
  const [reqSubmitting, setReqSubmitting] = useState(false);
  const [reqResult, setReqResult] = useState<{ ok: boolean; message: string } | null>(null);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, open]);

  const sendQuery = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    setInput('');
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', text: trimmed },
    ]);
    setLoading(true);

    try {
      const resp = await fetch('/api/chatbot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed, posts }),
      });

      const data = (await resp.json()) as {
        found?: boolean;
        reply?: string;
        matches?: AcademicPost[];
        error?: string;
      };

      if (!resp.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `b-err-${Date.now()}`,
            role: 'bot',
            text: data.error || 'Search assistant is temporarily unavailable. Please try again.',
          },
        ]);
      } else if (!data.found || !data.matches || data.matches.length === 0) {
        setReqResult(null);
        setReqForm((prev) => ({
          ...prev,
          requestedResource: trimmed,
        }));
        setMessages((prev) => [
          ...prev,
          {
            id: `b-miss-${Date.now()}`,
            role: 'bot',
            text: 'Sorry! This resource is not currently available on GCUF Knowledge Tree. Would you like to request this resource?',
            showRequestForm: true,
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `b-hit-${Date.now()}`,
            role: 'bot',
            text:
              data.reply ||
              `I found ${data.matches?.length} matching resource(s) on GCUF Knowledge Tree:`,
            matches: data.matches,
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `b-net-${Date.now()}`,
          role: 'bot',
          text: 'Could not reach the search service. Please check your connection and try again.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendQuery(input);
  };

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reqSubmitting) return;
    setReqSubmitting(true);
    setReqResult(null);
    try {
      const result = await submitMissingRequest(reqForm);
      setReqResult({ ok: result.ok, message: result.message });
    } catch {
      setReqResult({
        ok: false,
        message: 'Could not submit your request right now. Please try again.',
      });
    } finally {
      setReqSubmitting(false);
    }
  };

  const quickPrompts = [
    'I need BS Economics 6th Semester Notes',
    'Find Data Structures Past Papers',
    'Show me GCUF syllabus',
  ];

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open GCUF Knowledge Tree AI Assistant"
          className="h-12 px-4 rounded-full bg-[#06285D] hover:bg-[#031B43] text-white shadow-xl border-2 border-[#FFC928] inline-flex items-center gap-2.5 transition-transform hover:scale-[1.02]"
        >
          <Bot className="w-5 h-5 text-[#FFC928]" />
          <span className="text-sm font-semibold whitespace-nowrap">
            AI Academic Assistant
          </span>
        </button>
      )}

      {open && (
        <div
          role="dialog"
          aria-label="GCUF Knowledge Tree AI Assistant"
          className="w-[92vw] sm:w-[410px] h-[560px] max-h-[82vh] bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 flex flex-col overflow-hidden"
        >
          <div className="bg-[#06285D] text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-[#031B43] flex items-center justify-center shrink-0">
                <Bot className="w-5 h-5 text-[#FFC928]" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold truncate">
                  GCUF Knowledge Tree AI Assistant
                </h3>
                <p className="text-[11px] text-[#FFC928] truncate">
                  Searches published GCUF academic resources
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close AI Assistant"
              className="p-1.5 rounded-lg hover:bg-[#031B43] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-3.5 space-y-3.5 bg-[#F4F8FF] dark:bg-[#020B1C]"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[#06285D] text-white'
                      : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-800'
                  }`}
                >
                  {msg.text}
                </div>

                {msg.id === 'welcome' && messages.length === 1 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {quickPrompts.map((qp) => (
                      <button
                        key={qp}
                        type="button"
                        onClick={() => sendQuery(qp)}
                        className="text-xs px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[#06285D] dark:text-[#FFC928] hover:border-[#06285D] transition-colors text-left"
                      >
                        {qp}
                      </button>
                    ))}
                  </div>
                )}

                {msg.matches && msg.matches.length > 0 && (
                  <div className="w-full space-y-2.5 mt-2">
                    {msg.matches.map((post) => (
                      <div
                        key={post.id}
                        className="bg-white dark:bg-slate-900 rounded-xl p-3 border border-slate-200 dark:border-slate-800 space-y-2"
                      >
                        <div className="flex items-start gap-3">
                          {post.thumbnailUrl ? (
                            <img
                              src={post.thumbnailUrl}
                              alt={post.title}
                              referrerPolicy="no-referrer"
                              className="w-16 h-16 rounded-lg object-cover shrink-0 bg-slate-100 dark:bg-slate-800"
                            />
                          ) : (
                            <div className="w-16 h-16 rounded-lg bg-[#06285D]/10 dark:bg-slate-800 flex items-center justify-center shrink-0">
                              <BookOpen className="w-6 h-6 text-[#06285D] dark:text-[#FFC928]" />
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="text-[11px] font-semibold text-[#078B4C] dark:text-emerald-400">
                              {CATEGORY_LABELS[post.category]}
                              {post.publishedAt ? ` · ${post.publishedAt}` : ''}
                            </p>
                            <h4 className="text-sm font-bold text-[#06285D] dark:text-white leading-snug mt-0.5">
                              {post.title}
                            </h4>
                            <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 mt-1">
                              {post.description}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onNavigate({ view: 'post', slug: post.slug });
                            setOpen(false);
                          }}
                          className="w-full py-2 px-3 rounded-lg bg-[#078B4C] hover:opacity-95 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                        >
                          <span>Open Full Post</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {msg.showRequestForm && (
                  <form
                    onSubmit={handleRequestSubmit}
                    className="w-full mt-2 bg-white dark:bg-slate-900 rounded-xl p-3.5 border border-slate-200 dark:border-slate-800 space-y-2.5 text-xs"
                  >
                    <div className="flex items-center gap-2 font-bold text-[#06285D] dark:text-[#FFC928]">
                      <FileQuestion className="w-4 h-4" />
                      <span>Request This Missing Resource</span>
                    </div>
                    <input
                      required
                      value={reqForm.requestedResource}
                      onChange={(e) =>
                        setReqForm({ ...reqForm, requestedResource: e.target.value })
                      }
                      placeholder="Requested Resource"
                      className="w-full h-9 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800"
                    />
                    <input
                      required
                      value={reqForm.department}
                      onChange={(e) =>
                        setReqForm({ ...reqForm, department: e.target.value })
                      }
                      placeholder="Department (e.g., Economics)"
                      className="w-full h-9 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        required
                        value={reqForm.degreeProgram}
                        onChange={(e) =>
                          setReqForm({ ...reqForm, degreeProgram: e.target.value })
                        }
                        placeholder="Degree Program"
                        className="w-full h-9 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800"
                      />
                      <select
                        value={reqForm.semester}
                        onChange={(e) =>
                          setReqForm({ ...reqForm, semester: e.target.value })
                        }
                        className="w-full h-9 px-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800"
                      >
                        {GCUF_SEMESTERS.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                    <select
                      value={reqForm.resourceType}
                      onChange={(e) =>
                        setReqForm({
                          ...reqForm,
                          resourceType: e.target.value as ResourceCategory,
                        })
                      }
                      className="w-full h-9 px-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800"
                    >
                      <option value="notes">Notes</option>
                      <option value="past_papers">Past Papers</option>
                      <option value="results">Results</option>
                      <option value="scholarships">Scholarships</option>
                      <option value="admissions">Admissions</option>
                    </select>
                    <input
                      type="email"
                      value={reqForm.studentEmail}
                      onChange={(e) =>
                        setReqForm({ ...reqForm, studentEmail: e.target.value })
                      }
                      placeholder="Your Email (Optional)"
                      className="w-full h-9 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800"
                    />
                    <input
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={reqForm.honeypot}
                      onChange={(e) =>
                        setReqForm({ ...reqForm, honeypot: e.target.value })
                      }
                      className="hidden"
                    />
                    <button
                      type="submit"
                      disabled={reqSubmitting}
                      className="w-full h-9 rounded-lg bg-[#078B4C] text-white font-semibold hover:opacity-95 disabled:opacity-60"
                    >
                      {reqSubmitting ? 'Submitting Request...' : 'Submit Missing Resource Request'}
                    </button>
                    {reqResult && (
                      <div className="flex items-start gap-1.5 text-[#078B4C] dark:text-emerald-400 font-medium pt-1">
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{reqResult.message}</span>
                      </div>
                    )}
                  </form>
                )}
              </div>
            ))}

            {loading && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Searching GCUF Knowledge Tree resources...
              </p>
            )}
          </div>

          <form
            onSubmit={handleFormSubmit}
            className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask for notes, past papers, syllabus..."
              className="flex-1 h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#06285D]"
            />
            <button
              type="submit"
              disabled={loading}
              aria-label="Send message"
              className="h-10 px-3.5 rounded-lg bg-[#06285D] hover:bg-[#031B43] text-white inline-flex items-center justify-center disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
