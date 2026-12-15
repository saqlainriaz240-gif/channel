import React, { useState, useEffect } from 'react';
import {
  Calculator,
  Percent,
  GraduationCap,
  Award,
  CalendarCheck,
  FileText,
  BookMarked,
  ListTodo,
  Plus,
  Trash2,
} from 'lucide-react';

type ToolId =
  | 'percentage'
  | 'cgpa'
  | 'gpa'
  | 'marks'
  | 'attendance'
  | 'words'
  | 'citation'
  | 'planner';

interface CourseRow {
  id: number;
  name: string;
  credits: number;
  gradePoint: number;
}

interface PlannerTask {
  id: number;
  title: string;
  course: string;
  dueDate: string;
  done: boolean;
}

export function AcademicToolsSection() {
  const [activeTool, setActiveTool] = useState<ToolId>('cgpa');

  // 1. Percentage & 4. Marks Calculator
  const [obtainedMarks, setObtainedMarks] = useState('425');
  const [totalMarks, setTotalMarks] = useState('500');
  const numObt = Math.max(0, Number(obtainedMarks) || 0);
  const numTot = Math.max(0, Number(totalMarks) || 0);
  const pct = numTot > 0 ? ((numObt / numTot) * 100).toFixed(2) : '0.00';

  // Marks subjects breakdown
  const [subjectMarks, setSubjectMarks] = useState([
    { id: 1, subject: 'Subject 1', obtained: 78, total: 100 },
    { id: 2, subject: 'Subject 2', obtained: 84, total: 100 },
    { id: 3, subject: 'Subject 3', obtained: 72, total: 100 },
  ]);
  const sumObtained = subjectMarks.reduce((acc, s) => acc + (Number(s.obtained) || 0), 0);
  const sumTotal = subjectMarks.reduce((acc, s) => acc + (Number(s.total) || 0), 0);
  const marksPct = sumTotal > 0 ? ((sumObtained / sumTotal) * 100).toFixed(2) : '0.00';

  // 2. CGPA Calculator
  const [prevCgpa, setPrevCgpa] = useState('3.35');
  const [prevCredits, setPrevCredits] = useState('64');
  const [currGpa, setCurrGpa] = useState('3.72');
  const [currCredits, setCurrCredits] = useState('16');
  const totalCr = (Number(prevCredits) || 0) + (Number(currCredits) || 0);
  const cumulativeCgpa =
    totalCr > 0
      ? (
          ((Number(prevCgpa) || 0) * (Number(prevCredits) || 0) +
            (Number(currGpa) || 0) * (Number(currCredits) || 0)) /
          totalCr
        ).toFixed(2)
      : '0.00';

  // 3. Semester GPA Calculator
  const [courses, setCourses] = useState<CourseRow[]>([
    { id: 1, name: 'Development Economics', credits: 3, gradePoint: 4.0 },
    { id: 2, name: 'Econometrics', credits: 3, gradePoint: 3.67 },
    { id: 3, name: 'Islamic Banking & Finance', credits: 3, gradePoint: 3.33 },
  ]);
  const semCredits = courses.reduce((s, c) => s + (Number(c.credits) || 0), 0);
  const semGpa =
    semCredits > 0
      ? (
          courses.reduce(
            (s, c) => s + (Number(c.credits) || 0) * (Number(c.gradePoint) || 0),
            0
          ) / semCredits
        ).toFixed(2)
      : '0.00';

  // 5. Attendance Calculator
  const [attendedClasses, setAttendedClasses] = useState('29');
  const [heldClasses, setHeldClasses] = useState('36');
  const attNum = Math.max(0, Number(attendedClasses) || 0);
  const heldNum = Math.max(0, Number(heldClasses) || 0);
  const attPct = heldNum > 0 ? ((attNum / heldNum) * 100).toFixed(1) : '0.0';
  const neededFor75 =
    heldNum > 0 && attNum / heldNum < 0.75
      ? Math.max(0, Math.ceil((0.75 * heldNum - attNum) / 0.25))
      : 0;

  // 6. Word Counter
  const [essayText, setEssayText] = useState('');
  const wordCount = essayText.trim() ? essayText.trim().split(/\s+/).length : 0;
  const charCountNoSpaces = essayText.replace(/\s/g, '').length;
  const sentenceCount = essayText.trim()
    ? essayText.split(/[.!?]+/).filter((s) => s.trim().length > 0).length
    : 0;

  // 7. Citation Generator
  const [citation, setCitation] = useState({
    author: 'Todaro, M. P., & Smith, S. C.',
    year: '2020',
    title: 'Economic Development',
    publisher: 'Pearson Education',
    style: 'APA' as 'APA' | 'MLA' | 'Chicago',
  });

  // 8. Study Planner (localStorage)
  const [tasks, setTasks] = useState<PlannerTask[]>(() => {
    try {
      const saved = localStorage.getItem('gcuf_study_planner_v1');
      return saved ? (JSON.parse(saved) as PlannerTask[]) : [];
    } catch {
      return [];
    }
  });
  const [taskTitle, setTaskTitle] = useState('');
  const [taskCourse, setTaskCourse] = useState('');
  const [taskDue, setTaskDue] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem('gcuf_study_planner_v1', JSON.stringify(tasks));
    } catch {
      // Ignore storage quota issues
    }
  }, [tasks]);

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    setTasks((prev) => [
      {
        id: Date.now(),
        title: taskTitle.trim(),
        course: taskCourse.trim() || 'General Study',
        dueDate: taskDue || 'Upcoming',
        done: false,
      },
      ...prev,
    ]);
    setTaskTitle('');
    setTaskCourse('');
    setTaskDue('');
  };

  const tools: Array<{ id: ToolId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'cgpa', label: 'CGPA Calculator', icon: GraduationCap },
    { id: 'gpa', label: 'GPA Calculator', icon: Award },
    { id: 'percentage', label: 'Percentage Calculator', icon: Percent },
    { id: 'marks', label: 'Marks Calculator', icon: Calculator },
    { id: 'attendance', label: 'Attendance Calculator', icon: CalendarCheck },
    { id: 'words', label: 'Word Counter', icon: FileText },
    { id: 'citation', label: 'Citation Generator', icon: BookMarked },
    { id: 'planner', label: 'Study Planner', icon: ListTodo },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 bg-white dark:bg-slate-900 p-2 rounded-xl border border-slate-200 dark:border-slate-800">
        {tools.map((tool) => {
          const Icon = tool.icon;
          const active = activeTool === tool.id;
          return (
            <button
              key={tool.id}
              type="button"
              onClick={() => setActiveTool(tool.id)}
              className={`px-3.5 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#06285D] text-[#FFC928]'
                  : 'text-slate-700 dark:text-slate-200 hover:bg-[#F4F8FF] dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tool.label}</span>
            </button>
          );
        })}
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8">
        {activeTool === 'percentage' && (
          <div className="max-w-lg space-y-5">
            <div>
              <h2 className="text-2xl font-bold text-[#06285D] dark:text-white">
                Percentage Calculator
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                Calculate exact examination percentage from obtained and total marks.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                Obtained Marks
                <input
                  type="number"
                  min="0"
                  value={obtainedMarks}
                  onChange={(e) => setObtainedMarks(e.target.value)}
                  className="mt-1.5 w-full h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 font-mono tabular-nums"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                Total Marks
                <input
                  type="number"
                  min="1"
                  value={totalMarks}
                  onChange={(e) => setTotalMarks(e.target.value)}
                  className="mt-1.5 w-full h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 font-mono tabular-nums"
                />
              </label>
            </div>
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-baseline justify-between">
              <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                Calculated Percentage
              </span>
              <span className="text-3xl font-bold font-mono tabular-nums text-[#078B4C] dark:text-emerald-400">
                {pct}%
              </span>
            </div>
          </div>
        )}

        {activeTool === 'marks' && (
          <div className="max-w-2xl space-y-5">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div>
                <h2 className="text-2xl font-bold text-[#06285D] dark:text-white">
                  Marks Calculator
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                  Sum subject-wise obtained marks, total marks, and overall percentage.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setSubjectMarks((prev) => [
                    ...prev,
                    { id: Date.now(), subject: `Subject ${prev.length + 1}`, obtained: 75, total: 100 },
                  ])
                }
                className="px-3.5 py-2 rounded-lg bg-[#06285D] text-white text-sm font-semibold inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Add Subject
              </button>
            </div>
            <div className="space-y-2.5">
              {subjectMarks.map((row, idx) => (
                <div key={row.id} className="grid grid-cols-12 gap-2 items-center">
                  <input
                    value={row.subject}
                    onChange={(e) => {
                      const next = [...subjectMarks];
                      next[idx].subject = e.target.value;
                      setSubjectMarks(next);
                    }}
                    placeholder="Subject Name"
                    className="col-span-5 h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
                  />
                  <input
                    type="number"
                    min="0"
                    value={row.obtained}
                    onChange={(e) => {
                      const next = [...subjectMarks];
                      next[idx].obtained = Number(e.target.value);
                      setSubjectMarks(next);
                    }}
                    aria-label="Obtained marks"
                    className="col-span-3 h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm font-mono tabular-nums"
                  />
                  <input
                    type="number"
                    min="1"
                    value={row.total}
                    onChange={(e) => {
                      const next = [...subjectMarks];
                      next[idx].total = Number(e.target.value);
                      setSubjectMarks(next);
                    }}
                    aria-label="Total marks"
                    className="col-span-3 h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm font-mono tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() => setSubjectMarks((prev) => prev.filter((x) => x.id !== row.id))}
                    aria-label="Remove subject"
                    className="col-span-1 h-10 flex items-center justify-center text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
              <span className="text-sm font-medium text-slate-600 dark:text-slate-300 font-mono tabular-nums">
                Total: {sumObtained} / {sumTotal}
              </span>
              <span className="text-2xl font-bold font-mono tabular-nums text-[#078B4C] dark:text-emerald-400">
                Overall: {marksPct}%
              </span>
            </div>
          </div>
        )}

        {activeTool === 'cgpa' && (
          <div className="max-w-xl space-y-5">
            <div>
              <h2 className="text-2xl font-bold text-[#06285D] dark:text-white">
                GCUF CGPA Calculator
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                Compute your updated cumulative GPA by combining previous credit hours with your latest semester.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="text-sm font-medium">
                Previous CGPA (0.00 – 4.00)
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="4"
                  value={prevCgpa}
                  onChange={(e) => setPrevCgpa(e.target.value)}
                  className="mt-1.5 w-full h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 font-mono tabular-nums"
                />
              </label>
              <label className="text-sm font-medium">
                Completed Credit Hours
                <input
                  type="number"
                  min="0"
                  value={prevCredits}
                  onChange={(e) => setPrevCredits(e.target.value)}
                  className="mt-1.5 w-full h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 font-mono tabular-nums"
                />
              </label>
              <label className="text-sm font-medium">
                Current Semester GPA
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="4"
                  value={currGpa}
                  onChange={(e) => setCurrGpa(e.target.value)}
                  className="mt-1.5 w-full h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 font-mono tabular-nums"
                />
              </label>
              <label className="text-sm font-medium">
                Current Semester Credit Hours
                <input
                  type="number"
                  min="0"
                  value={currCredits}
                  onChange={(e) => setCurrCredits(e.target.value)}
                  className="mt-1.5 w-full h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 font-mono tabular-nums"
                />
              </label>
            </div>
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-baseline justify-between">
              <span className="text-sm text-slate-600 dark:text-slate-300 font-mono tabular-nums">
                Total Credit Hours: {totalCr}
              </span>
              <span className="text-3xl font-bold font-mono tabular-nums text-[#078B4C] dark:text-emerald-400">
                {cumulativeCgpa} / 4.00
              </span>
            </div>
          </div>
        )}

        {activeTool === 'gpa' && (
          <div className="max-w-2xl space-y-5">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div>
                <h2 className="text-2xl font-bold text-[#06285D] dark:text-white">
                  Semester GPA Calculator
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                  Enter course credit hours and grade points (4.00 scale) to compute semester GPA.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setCourses((prev) => [
                    ...prev,
                    { id: Date.now(), name: `Course ${prev.length + 1}`, credits: 3, gradePoint: 3.5 },
                  ])
                }
                className="px-3.5 py-2 rounded-lg bg-[#06285D] text-white text-sm font-semibold inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Add Course
              </button>
            </div>
            <div className="space-y-2.5">
              {courses.map((c, idx) => (
                <div key={c.id} className="grid grid-cols-12 gap-2 items-center">
                  <input
                    value={c.name}
                    onChange={(e) => {
                      const next = [...courses];
                      next[idx].name = e.target.value;
                      setCourses(next);
                    }}
                    placeholder="Course Name"
                    className="col-span-5 h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
                  />
                  <input
                    type="number"
                    min="1"
                    max="6"
                    value={c.credits}
                    onChange={(e) => {
                      const next = [...courses];
                      next[idx].credits = Number(e.target.value);
                      setCourses(next);
                    }}
                    aria-label="Credit hours"
                    className="col-span-3 h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm font-mono tabular-nums"
                  />
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="4"
                    value={c.gradePoint}
                    onChange={(e) => {
                      const next = [...courses];
                      next[idx].gradePoint = Number(e.target.value);
                      setCourses(next);
                    }}
                    aria-label="Grade point"
                    className="col-span-3 h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm font-mono tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() => setCourses((prev) => prev.filter((x) => x.id !== c.id))}
                    aria-label="Delete course"
                    className="col-span-1 h-10 flex items-center justify-center text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-baseline justify-between">
              <span className="text-sm text-slate-600 dark:text-slate-300 font-mono tabular-nums">
                Total Credit Hours: {semCredits}
              </span>
              <span className="text-3xl font-bold font-mono tabular-nums text-[#078B4C] dark:text-emerald-400">
                GPA: {semGpa}
              </span>
            </div>
          </div>
        )}

        {activeTool === 'attendance' && (
          <div className="max-w-lg space-y-5">
            <div>
              <h2 className="text-2xl font-bold text-[#06285D] dark:text-white">
                75% Attendance Calculator
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                Verify your GCUF 75% exam eligibility threshold and check how many consecutive classes are needed.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="text-sm font-medium">
                Classes Attended
                <input
                  type="number"
                  min="0"
                  value={attendedClasses}
                  onChange={(e) => setAttendedClasses(e.target.value)}
                  className="mt-1.5 w-full h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 font-mono tabular-nums"
                />
              </label>
              <label className="text-sm font-medium">
                Total Classes Held
                <input
                  type="number"
                  min="1"
                  value={heldClasses}
                  onChange={(e) => setHeldClasses(e.target.value)}
                  className="mt-1.5 w-full h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 font-mono tabular-nums"
                />
              </label>
            </div>
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                  Current Attendance
                </span>
                <span
                  className={`text-3xl font-bold font-mono tabular-nums ${
                    Number(attPct) >= 75
                      ? 'text-[#078B4C] dark:text-emerald-400'
                      : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {attPct}%
                </span>
              </div>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                {Number(attPct) >= 75
                  ? 'Status: Eligible for GCUF semester examinations (75%+ satisfied).'
                  : `Status: Below 75%. Attend ${neededFor75} consecutive class${neededFor75 === 1 ? '' : 'es'} to reach 75%.`}
              </p>
            </div>
          </div>
        )}

        {activeTool === 'words' && (
          <div className="space-y-4">
            <div>
              <h2 className="text-2xl font-bold text-[#06285D] dark:text-white">
                Assignment Word Counter
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                Count words, characters, and sentences for essays, term papers, and abstracts.
              </p>
            </div>
            <textarea
              rows={7}
              value={essayText}
              onChange={(e) => setEssayText(e.target.value)}
              placeholder="Paste or write your assignment text here..."
              className="w-full p-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#06285D]"
            />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 font-mono tabular-nums text-sm">
              <div className="p-3 rounded-lg bg-[#F4F8FF] dark:bg-slate-800">
                <span className="block text-xs text-slate-500 dark:text-slate-400">Words</span>
                <span className="text-xl font-bold text-[#06285D] dark:text-white">{wordCount}</span>
              </div>
              <div className="p-3 rounded-lg bg-[#F4F8FF] dark:bg-slate-800">
                <span className="block text-xs text-slate-500 dark:text-slate-400">Characters</span>
                <span className="text-xl font-bold text-[#06285D] dark:text-white">{essayText.length}</span>
              </div>
              <div className="p-3 rounded-lg bg-[#F4F8FF] dark:bg-slate-800">
                <span className="block text-xs text-slate-500 dark:text-slate-400">No Spaces</span>
                <span className="text-xl font-bold text-[#06285D] dark:text-white">{charCountNoSpaces}</span>
              </div>
              <div className="p-3 rounded-lg bg-[#F4F8FF] dark:bg-slate-800">
                <span className="block text-xs text-slate-500 dark:text-slate-400">Sentences</span>
                <span className="text-xl font-bold text-[#06285D] dark:text-white">{sentenceCount}</span>
              </div>
            </div>
          </div>
        )}

        {activeTool === 'citation' && (
          <div className="max-w-2xl space-y-5">
            <div>
              <h2 className="text-2xl font-bold text-[#06285D] dark:text-white">
                Academic Citation Generator
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                Format textbook and research citations in APA, MLA, or Chicago style.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                value={citation.author}
                onChange={(e) => setCitation({ ...citation, author: e.target.value })}
                placeholder="Author(s)"
                className="h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
              />
              <input
                value={citation.year}
                onChange={(e) => setCitation({ ...citation, year: e.target.value })}
                placeholder="Publication Year"
                className="h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
              />
              <input
                value={citation.title}
                onChange={(e) => setCitation({ ...citation, title: e.target.value })}
                placeholder="Book or Article Title"
                className="h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
              />
              <input
                value={citation.publisher}
                onChange={(e) => setCitation({ ...citation, publisher: e.target.value })}
                placeholder="Publisher / Journal"
                className="h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
              />
            </div>
            <div className="flex gap-2">
              {(['APA', 'MLA', 'Chicago'] as const).map((style) => (
                <button
                  key={style}
                  type="button"
                  onClick={() => setCitation({ ...citation, style })}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${
                    citation.style === style
                      ? 'bg-[#06285D] text-[#FFC928]'
                      : 'bg-[#F4F8FF] dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>
            <div className="p-4 rounded-xl bg-[#F4F8FF] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm">
              {citation.style === 'APA' && (
                <p>
                  {citation.author} ({citation.year}). <em>{citation.title}</em>. {citation.publisher}.
                </p>
              )}
              {citation.style === 'MLA' && (
                <p>
                  {citation.author} <em>{citation.title}</em>. {citation.publisher}, {citation.year}.
                </p>
              )}
              {citation.style === 'Chicago' && (
                <p>
                  {citation.author} {citation.year}. <em>{citation.title}</em>. {citation.publisher}.
                </p>
              )}
            </div>
          </div>
        )}

        {activeTool === 'planner' && (
          <div className="max-w-2xl space-y-5">
            <div>
              <h2 className="text-2xl font-bold text-[#06285D] dark:text-white">
                Semester Study Planner
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                Organize assignments, quizzes, and exam revision topics. Saved locally in your browser.
              </p>
            </div>
            <form onSubmit={addTask} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <input
                required
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder="Study task (e.g., Revise Solow Growth Model)"
                className="sm:col-span-5 h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
              />
              <input
                value={taskCourse}
                onChange={(e) => setTaskCourse(e.target.value)}
                placeholder="Subject"
                className="sm:col-span-3 h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-sm"
              />
              <input
                type="date"
                value={taskDue}
                onChange={(e) => setTaskDue(e.target.value)}
                className="sm:col-span-2 h-11 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-xs"
              />
              <button
                type="submit"
                className="sm:col-span-2 h-11 rounded-lg bg-[#078B4C] text-white text-sm font-semibold hover:opacity-95"
              >
                Add Task
              </button>
            </form>

            {tasks.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
                No study tasks added yet. Add your first exam revision or assignment deadline above.
              </p>
            ) : (
              <ul className="divide-y divide-slate-200 dark:divide-slate-800">
                {tasks.map((task) => (
                  <li key={task.id} className="py-3 flex items-center justify-between gap-3">
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={task.done}
                        onChange={() =>
                          setTasks((prev) =>
                            prev.map((t) => (t.id === task.id ? { ...t, done: !t.done } : t))
                          )
                        }
                        className="mt-1 h-4 w-4 accent-[#078B4C]"
                      />
                      <div>
                        <span
                          className={`block text-sm font-medium ${
                            task.done ? 'line-through text-slate-400' : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {task.title}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {task.course} · Due {task.dueDate}
                        </span>
                      </div>
                    </label>
                    <button
                      type="button"
                      onClick={() => setTasks((prev) => prev.filter((t) => t.id !== task.id))}
                      aria-label="Delete study task"
                      className="text-xs text-red-600 hover:underline px-2 py-1"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
