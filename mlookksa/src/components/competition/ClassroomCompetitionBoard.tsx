import React, { useState, useEffect, useRef } from "react";
import { COMPETITION_QUESTIONS, StudentRecord, shuffleQuestionOptions } from "../../data/hajjLessonData";
import { SOCIAL_STUDIES_COMPETITION_QUESTIONS } from "../../data/socialStudiesLessonData";
import { sound } from "../../utils/soundService";
import { competitionSync, LivePlayer } from "../../utils/competitionSync";
import { CompetitionPodiumResult } from "./CompetitionPodiumResult";
import {
  Timer,
  Dice5,
  Eye,
  Check,
  X,
  Smartphone,
  Play,
  Users,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

export interface CompetitionConfig {
  mode: "single" | "multi" | "teams";
  classrooms: string[];
  questionCount: number;
  secondsPerQuestion: number;
  pin: string;
}

interface ClassroomCompetitionBoardProps {
  config: CompetitionConfig;
  allStudents: StudentRecord[];
  onUpdateStudents: (updated: StudentRecord[]) => void;
  onExit: () => void;
  teacherName?: string;
  teacherSignature?: string | null;
  lessonId?: "hajj" | "social-studies";
}

interface ParticipantScore {
  name: string;
  classroom: string;
  score: number;
  correctAnswers: number;
  isFinished?: boolean;
}

export const ClassroomCompetitionBoard: React.FC<ClassroomCompetitionBoardProps> = ({
  config,
  allStudents,
  onUpdateStudents,
  onExit,
  teacherName = "علي راجحي",
  teacherSignature,
  lessonId = "social-studies",
}) => {
  const isSingleClass = config.mode === "single";
  const primaryClassroom = config.classrooms[0] || "شعبة أ";
  const isSocial = lessonId === "social-studies";

  // Pick questions with shuffled answer options
  const [questions] = useState(() => {
    const pool = isSocial
      ? [...SOCIAL_STUDIES_COMPETITION_QUESTIONS]
      : [...COMPETITION_QUESTIONS];
    return pool
      .sort(() => Math.random() - 0.5)
      .slice(0, Math.min(config.questionCount, pool.length))
      .map((q) => shuffleQuestionOptions(q));
  });

  const [currentIdx, setCurrentIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(config.secondsPerQuestion);
  const [timerRunning, setTimerRunning] = useState(true);
  const [revealed, setRevealed] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [selectedStudentForTurn, setSelectedStudentForTurn] = useState<string | null>(null);

  // Track which students have answered the current question
  const [answeredStudents, setAnsweredStudents] = useState<Set<string>>(new Set());
  const [allAnsweredNotice, setAllAnsweredNotice] = useState(false);

  // Initialize roster participants
  const [participants, setParticipants] = useState<ParticipantScore[]>(() => {
    if (isSingleClass) {
      const classStudents = allStudents.filter((s) => s.classroom === primaryClassroom);
      if (classStudents.length > 0) {
        return classStudents.map((s) => ({
          name: s.name,
          classroom: primaryClassroom,
          score: 0,
          correctAnswers: 0,
          isFinished: false,
        }));
      }
      return [
        { name: "Ali Rajhi", classroom: primaryClassroom, score: 0, correctAnswers: 0 },
        { name: "محمد عبدالله", classroom: primaryClassroom, score: 0, correctAnswers: 0 },
        { name: "خالد بن فهد", classroom: primaryClassroom, score: 0, correctAnswers: 0 },
        { name: "أحمد الزهراني", classroom: primaryClassroom, score: 0, correctAnswers: 0 },
        { name: "عمر بن سعيد", classroom: primaryClassroom, score: 0, correctAnswers: 0 },
      ];
    } else {
      return config.classrooms.map((c) => ({
        name: c,
        classroom: c,
        score: 0,
        correctAnswers: 0,
        isFinished: false,
      }));
    }
  });

  const currentQ = questions[currentIdx] || questions[0];
  const autoNextTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const simulatedAnswersRef = useRef<Set<string>>(new Set());

  // Initialize and broadcast session on mount
  useEffect(() => {
    competitionSync.createSession({
      pin: config.pin,
      mode: config.mode,
      classrooms: config.classrooms,
      questionCount: questions.length,
      secondsPerQuestion: config.secondsPerQuestion,
      initialStudents: participants.map((p) => ({ name: p.name, classroom: p.classroom })),
    });

    // Subscribe to live player updates
    const unsubscribe = competitionSync.subscribe((session) => {
      if (!session || session.pin !== config.pin) return;

      if (session.status === "finished") {
        setIsFinished(true);
      }

      // Sync players from live sessions into participants
      const remotePlayers = Object.values(session.players);
      if (remotePlayers.length > 0) {
        setParticipants((prev) => {
          const map = new Map<string, ParticipantScore>();
          prev.forEach((p) => map.set(p.name, { ...p }));

          remotePlayers.forEach((rp: LivePlayer) => {
            const existing = map.get(rp.name);
            map.set(rp.name, {
              name: rp.name,
              classroom: rp.classroom || primaryClassroom,
              score: Math.max(existing?.score || 0, rp.score),
              correctAnswers: Math.max(existing?.correctAnswers || 0, rp.correctAnswers),
              isFinished: rp.isFinished || existing?.isFinished || false,
            });

            // If player answered current question on their device
            if (rp.lastAnsweredQuestionIndex >= currentIdx) {
              setAnsweredStudents((set) => new Set(set).add(rp.name));
            }
          });

          return Array.from(map.values());
        });
      }
    });

    return () => unsubscribe();
  }, [config.pin, currentIdx]);

  // Check if ALL students have answered the current question -> Move immediately!
  useEffect(() => {
    if (participants.length === 0 || isFinished) return;

    // Check if every participant answered
    const allAnswered =
      answeredStudents.size >= participants.length && participants.length > 0;

    if (allAnswered && !allAnsweredNotice) {
      setAllAnsweredNotice(true);
      setRevealed(true);
      sound.playCorrect();

      // Automatically advance to the next question immediately after 1.2s feedback
      if (autoNextTimeoutRef.current) clearTimeout(autoNextTimeoutRef.current);
      autoNextTimeoutRef.current = setTimeout(() => {
        handleNext();
      }, 1200);
    }
  }, [answeredStudents.size, participants.length, isFinished, allAnsweredNotice]);

  // Timer & Simulated student answer progression
  useEffect(() => {
    if (!timerRunning || revealed || isFinished || allAnsweredNotice) return;

    if (timeLeft <= 0) {
      sound.playWrong();
      setRevealed(true);
      // Advance to next after time up
      autoNextTimeoutRef.current = setTimeout(() => {
        handleNext();
      }, 1500);
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        const nextTime = prev - 1;

        // Progressively simulate classroom student answers during the first few seconds
        if (isSingleClass && participants.length > 0) {
          participants.forEach((p) => {
            const key = `${p.name}_q${currentIdx}`;
            if (!simulatedAnswersRef.current.has(key)) {
              // High probability (50% per second) so all students finish within 3-5 seconds!
              if (Math.random() < 0.5) {
                simulatedAnswersRef.current.add(key);
                setAnsweredStudents((set) => new Set(set).add(p.name));

                const isCorrect = Math.random() < 0.85; // 85% accuracy
                if (isCorrect) {
                  const pts = 10 + Math.round((nextTime / config.secondsPerQuestion) * 5);
                  setParticipants((prevList) =>
                    prevList.map((item) =>
                      item.name === p.name
                        ? { ...item, score: item.score + pts, correctAnswers: item.correctAnswers + 1 }
                        : item
                    )
                  );
                }
              }
            }
          });
        }

        return nextTime;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, timerRunning, revealed, isFinished, isSingleClass, currentIdx, participants, allAnsweredNotice]);

  // Cleanup timeout on unmount or question change
  useEffect(() => {
    return () => {
      if (autoNextTimeoutRef.current) clearTimeout(autoNextTimeoutRef.current);
    };
  }, [currentIdx]);

  // Random Student Picker
  const handleDrawRandomStudent = () => {
    sound.playClick();
    if (participants.length === 0) return;
    const randomIdx = Math.floor(Math.random() * participants.length);
    setSelectedStudentForTurn(participants[randomIdx].name);
  };

  // Reveal Answer
  const handleRevealAnswer = () => {
    sound.playClick();
    setRevealed(true);
  };

  // Award Points to a Student manually
  const handleAwardStudent = (studentName: string, isCorrect: boolean) => {
    setAnsweredStudents((set) => new Set(set).add(studentName));
    if (isCorrect) {
      sound.playCorrect();
      setParticipants((prev) =>
        prev.map((p) =>
          p.name === studentName
            ? { ...p, score: p.score + 10, correctAnswers: p.correctAnswers + 1 }
            : p
        )
      );
    } else {
      sound.playWrong();
    }
  };

  // Move to next question or conclude race immediately
  const handleNext = () => {
    if (autoNextTimeoutRef.current) clearTimeout(autoNextTimeoutRef.current);
    sound.stopAll();
    sound.playClick();

    if (currentIdx + 1 < questions.length) {
      const nextIdx = currentIdx + 1;
      setCurrentIdx(nextIdx);
      setTimeLeft(config.secondsPerQuestion);
      setRevealed(false);
      setSelectedStudentForTurn(null);
      setAnsweredStudents(new Set());
      setAllAnsweredNotice(false);

      // Broadcast new question to all student devices
      competitionSync.advanceSessionQuestion(config.pin, nextIdx);
    } else {
      // Race finished! End race on all connected screens
      finishRace();
    }
  };

  const finishRace = () => {
    if (autoNextTimeoutRef.current) clearTimeout(autoNextTimeoutRef.current);
    setIsFinished(true);
    competitionSync.finishSession(config.pin);

    // Save final scores to student records in Teacher Dashboard
    const updatedStudents = [...allStudents];
    participants.forEach((p) => {
      const idx = updatedStudents.findIndex((s) => s.name === p.name);
      if (idx !== -1) {
        updatedStudents[idx] = {
          ...updatedStudents[idx],
          points: Math.min(140, Math.max(updatedStudents[idx].points, p.score)),
          attempts: updatedStudents[idx].attempts + 1,
          status: "مكتمل",
          lastActive: "سباق الفصل المباشر",
        };
      } else {
        updatedStudents.push({
          id: `st-${Date.now()}-${Math.random()}`,
          name: p.name,
          classroom: primaryClassroom,
          attempts: 1,
          points: p.score,
          completedStations: 12,
          isCompleted: true,
          status: "مكتمل",
          lastActive: "سباق الفصل المباشر",
          stationResults: {},
        });
      }
    });
    onUpdateStudents(updatedStudents);
  };

  const handleResetCompetition = () => {
    sound.playClick();
    if (autoNextTimeoutRef.current) clearTimeout(autoNextTimeoutRef.current);
    simulatedAnswersRef.current.clear();
    setCurrentIdx(0);
    setTimeLeft(config.secondsPerQuestion);
    setRevealed(false);
    setIsFinished(false);
    setSelectedStudentForTurn(null);
    setAnsweredStudents(new Set());
    setAllAnsweredNotice(false);
    setParticipants((prev) => prev.map((p) => ({ ...p, score: 0, correctAnswers: 0, isFinished: false })));

    // Re-create session
    competitionSync.createSession({
      pin: config.pin,
      mode: config.mode,
      classrooms: config.classrooms,
      questionCount: questions.length,
      secondsPerQuestion: config.secondsPerQuestion,
      initialStudents: participants.map((p) => ({ name: p.name, classroom: p.classroom })),
    });
  };

  // Sort participants by score
  const sortedParticipants = [...participants].sort((a, b) => b.score - a.score);

  // ----------------------------------------------------
  // FINISHED VIEW (PODIUM: TOP 3 ON TOP, REST BELOW)
  // ----------------------------------------------------
  if (isFinished) {
    return (
      <CompetitionPodiumResult
        title="سباق ملوك المملكة العربية السعودية التفاعلي المباشر"
        classroomLabel={isSingleClass ? `جميع طلاب ${primaryClassroom}` : config.classrooms.join(" × ")}
        pin={config.pin}
        teacherName={teacherName}
        teacherSignature={teacherSignature}
        participants={participants.map((p) => ({
          name: p.name,
          classroom: p.classroom,
          score: p.score,
          correctAnswers: p.correctAnswers,
          totalQuestions: questions.length,
        }))}
        onRestart={handleResetCompetition}
        onExit={onExit}
        isTeacherView={true}
      />
    );
  }

  // ----------------------------------------------------
  // ACTIVE QUESTION SCREEN
  // ----------------------------------------------------
  const timerPercent = (timeLeft / config.secondsPerQuestion) * 100;
  const isTimeLow = timeLeft <= 5;
  const totalCount = participants.length;
  const answeredCount = Math.min(totalCount, answeredStudents.size);

  return (
    <div className="mx-auto max-w-6xl space-y-5 animate-pop">
      {/* Top Banner (Classroom & Live PIN) */}
      <div className="card bg-gradient-to-r from-[#0b4f3f] to-[#0f766e] p-5 sm:p-6 text-white shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-black">
                {isSingleClass
                  ? `🎯 سباق طلاب شعبة واحدة: ${primaryClassroom}`
                  : `🏫 سباق الشُّعب: ${config.classrooms.join(" × ")}`}
              </span>
              <span className="rounded-full bg-amber-400 px-3 py-1 text-xs font-black text-[#0b4f3f] flex items-center gap-1">
                <Play className="h-3 w-3 fill-current" />
                <span>السباق في وقت واحد لجميع الطلاب</span>
              </span>
            </div>
            <h1 className="text-xl sm:text-3xl font-black mt-2">
              شاشة المعلم — السباق المتزامن المباشر
            </h1>
          </div>

          {/* PIN & Quick Actions */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-2xl border-2 border-amber-300 bg-amber-400/20 px-4 py-2 text-center">
              <span className="text-[11px] font-bold text-amber-200 block">
                رمز السباق للأجهزة (PIN):
              </span>
              <span className="text-2xl sm:text-3xl font-black tracking-widest text-amber-300">
                {config.pin}
              </span>
            </div>

            <button
              type="button"
              onClick={finishRace}
              className="rounded-xl bg-amber-500 hover:bg-amber-400 text-[#0b4f3f] px-3.5 py-2.5 text-xs sm:text-sm font-black transition cursor-pointer shadow-sm"
            >
              🏁 إنهاء السباق وعرض النتيجة
            </button>

            <button
              type="button"
              onClick={onExit}
              className="rounded-xl border border-white/30 bg-white/10 px-3.5 py-2.5 text-xs sm:text-sm font-black hover:bg-white/20 transition cursor-pointer"
            >
              ↩ رجوع للوحة
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Question & Timer (8 cols) */}
        <div className="space-y-4 lg:col-span-8">
          <div className="card bg-white p-6 sm:p-8 border-2 border-emerald-200 shadow-xl space-y-6">
            {/* Question Header & Live Answer Counter */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-black text-emerald-900">
                  السؤال {currentIdx + 1} من {questions.length}
                </span>

                {/* Real-time Answer Counter Badge */}
                <span className="rounded-full bg-emerald-50 border border-emerald-300 px-3 py-1 text-xs font-black text-[#0f766e] flex items-center gap-1.5 animate-pulse">
                  <Users className="h-3.5 w-3.5 text-emerald-600" />
                  <span>
                    أجاب {answeredCount} من {totalCount} طلاب
                  </span>
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Timer className={`h-4 w-4 ${isTimeLow ? "text-rose-500 animate-spin" : "text-amber-500"}`} />
                <span className={`text-sm font-black ${isTimeLow ? "text-rose-600 animate-pulse font-extrabold" : "text-slate-700"}`}>
                  {timeLeft} ثانية
                </span>
                <button
                  type="button"
                  onClick={() => setTimerRunning(!timerRunning)}
                  className="text-xs font-bold text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {timerRunning ? "⏸ إيقاف" : "▶️ تشغيل"}
                </button>
              </div>
            </div>

            {/* Timer Bar */}
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all duration-1000 ${
                  isTimeLow ? "bg-rose-500" : timeLeft <= 10 ? "bg-amber-500" : "bg-emerald-500"
                }`}
                style={{ width: `${timerPercent}%` }}
              />
            </div>

            {/* Prompt */}
            <h2 className="text-xl sm:text-2xl font-black text-[#0b4f3f] leading-snug">
              {currentQ.prompt}
            </h2>

            {/* Options */}
            <div className="grid gap-3 sm:grid-cols-2">
              {currentQ.options.map((opt, idx) => {
                const isCorrect = idx === currentQ.answer;

                let style = "border-slate-200 bg-white text-slate-800 hover:border-emerald-300";
                if (revealed) {
                  if (isCorrect) {
                    style = "border-emerald-500 bg-emerald-500 text-white shadow-md ring-2 ring-emerald-300";
                  } else {
                    style = "border-slate-200 bg-slate-50 text-slate-400 opacity-60";
                  }
                }

                return (
                  <div
                    key={idx}
                    className={`rounded-2xl border-2 p-4 text-right text-base sm:text-lg font-black transition ${style}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="grid h-8 w-8 place-items-center rounded-xl bg-white/20 border border-current text-sm font-black shrink-0">
                        {idx + 1}
                      </span>
                      <span>{opt}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* All Answered Immediate Transition Banner */}
            {allAnsweredNotice && (
              <div className="rounded-2xl border-2 border-emerald-400 bg-emerald-100/90 p-4 text-center font-black text-emerald-950 text-base sm:text-lg animate-pop shadow-md flex items-center justify-center gap-2">
                <Sparkles className="h-5 w-5 text-amber-600 animate-spin" />
                <span>
                  🎉 أجاب جميع الطلاب ({totalCount} من {totalCount})! جاري الانتقال للسؤال التالي مباشرة...
                </span>
                <Sparkles className="h-5 w-5 text-amber-600 animate-spin" />
              </div>
            )}

            {/* Revealed Explanation */}
            {revealed && !allAnsweredNotice && (
              <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-4 text-emerald-950 text-sm font-bold animate-pop">
                <span className="font-black text-emerald-900 block mb-1">
                  ✅ الإجابة الصحيحة: {currentQ.options[currentQ.answer]}
                </span>
                <p>💡 {currentQ.explain}</p>
              </div>
            )}

            {/* Controls Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
              <div className="flex items-center gap-2">
                {/* Random Student Picker */}
                <button
                  type="button"
                  onClick={handleDrawRandomStudent}
                  className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-black text-[#0b4f3f] hover:bg-emerald-100 transition cursor-pointer flex items-center gap-1.5 shadow-xs"
                  title="سحب قرعة لاختيار طالب من الشعبة للإجابة"
                >
                  <Dice5 className="h-4 w-4 text-emerald-700" />
                  <span>قرعة اختيار طالب</span>
                </button>

                {selectedStudentForTurn && (
                  <span className="rounded-xl bg-amber-100 px-3 py-1.5 text-xs font-black text-amber-950 border border-amber-300 animate-pop">
                    🎯 الطالب المختار: <span className="underline">{selectedStudentForTurn}</span>
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {!revealed && (
                  <button
                    type="button"
                    onClick={handleRevealAnswer}
                    className="btn-gold text-sm py-2 px-5 cursor-pointer shadow-md flex items-center gap-1.5"
                  >
                    <Eye className="h-4 w-4" />
                    <span>كشف الإجابة</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleNext}
                  className="btn-primary text-sm sm:text-base py-2.5 px-6 cursor-pointer shadow-md"
                >
                  <span>
                    {currentIdx + 1 < questions.length ? "السؤال التالي ⬅" : "إنهاء وعرض منصة التتويج 🏆"}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Live Student Leaderboard with Answer Status (4 cols) */}
        <div className="space-y-4 lg:col-span-4">
          <div className="card bg-white p-5 border-2 border-emerald-200 shadow-md space-y-4">
            <div className="flex items-center justify-between border-b border-emerald-100 pb-3">
              <div>
                <h3 className="text-base font-black text-[#0b4f3f] flex items-center gap-1.5">
                  <Smartphone className="h-4 w-4 text-[#0f766e]" />
                  <span>المتسابقون ({participants.length})</span>
                </h3>
                <p className="text-[11px] font-bold text-slate-400">
                  تحديث فوري للإجابات والنقاط
                </p>
              </div>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-black text-emerald-900 flex items-center gap-1">
                <Users className="h-3 w-3" />
                <span>{primaryClassroom}</span>
              </span>
            </div>

            {/* List of students with live status badge */}
            <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
              {sortedParticipants.map((p, rank) => {
                const isSelected = selectedStudentForTurn === p.name;
                const hasAnsweredCurrent = answeredStudents.has(p.name);

                return (
                  <div
                    key={p.name}
                    className={`rounded-2xl border-2 p-3 transition flex items-center justify-between ${
                      isSelected
                        ? "border-[#0f766e] bg-[#e6f6f3] shadow-md ring-2 ring-emerald-300"
                        : hasAnsweredCurrent
                        ? "border-emerald-300 bg-emerald-50/50"
                        : rank < 3
                        ? "border-amber-300 bg-amber-50/40"
                        : "border-slate-100 bg-[#fdfbf7]"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`grid h-7 w-7 place-items-center rounded-lg text-xs font-black ${
                          rank === 0
                            ? "bg-amber-400 text-[#0b4f3f]"
                            : rank === 1
                            ? "bg-slate-300 text-slate-800"
                            : rank === 2
                            ? "bg-amber-600 text-white"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {rank === 0 ? "🥇" : rank === 1 ? "🥈" : rank === 2 ? "🥉" : rank + 1}
                      </span>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <p className="text-sm font-black text-slate-800">{p.name}</p>
                          {hasAnsweredCurrent && (
                            <span title="تم استلام الإجابة">
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] font-bold text-slate-400">
                          {p.correctAnswers} صحيحة {hasAnsweredCurrent ? "• تم الحل ✓" : "• يفكر 🤔"}
                        </span>
                      </div>
                    </div>

                    {/* Points & Quick manual toggle buttons */}
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-black text-[#0f766e]">{p.score} ن</span>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleAwardStudent(p.name, true)}
                          className="rounded-lg bg-emerald-100 p-1 text-emerald-800 hover:bg-emerald-200 transition cursor-pointer"
                          title="إضافة 10 نقاط لهذا الطالب"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAwardStudent(p.name, false)}
                          className="rounded-lg bg-rose-100 p-1 text-rose-800 hover:bg-rose-200 transition cursor-pointer"
                          title="إجابة خاطئة"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="rounded-xl bg-[#e6f6f3] p-2.5 text-[11px] font-black text-emerald-900 border border-emerald-200 text-center">
              ⚡ عند إجابة جميع الطلاب ينتقل السؤال تلقائياً وفوراً دون انتظار العداد!
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
