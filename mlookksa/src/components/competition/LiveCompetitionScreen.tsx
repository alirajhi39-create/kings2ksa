import React, { useState, useEffect, useRef } from "react";
import { COMPETITION_QUESTIONS, shuffleQuestionOptions } from "../../data/hajjLessonData";
import { SOCIAL_STUDIES_COMPETITION_QUESTIONS } from "../../data/socialStudiesLessonData";
import { sound } from "../../utils/soundService";
import { competitionSync } from "../../utils/competitionSync";
import { CompetitionPodiumResult, PodiumParticipant } from "./CompetitionPodiumResult";
import { Timer, CheckCircle, XCircle, ArrowLeft, Home, Play, Sparkles } from "lucide-react";

export interface CompetitionConfig {
  mode: "single" | "multi" | "teams";
  classrooms: string[];
  questionCount: number;
  secondsPerQuestion: number;
  pin: string;
}

interface LiveCompetitionScreenProps {
  config: CompetitionConfig;
  studentName: string;
  classroom: string;
  onFinish: (result: {
    studentName: string;
    classroom: string;
    points: number;
    correctCount: number;
    totalQuestions: number;
  }) => void;
  onExit: () => void;
  teacherName?: string;
  teacherSignature?: string | null;
  lessonId?: "hajj" | "social-studies";
}

export const LiveCompetitionScreen: React.FC<LiveCompetitionScreenProps> = ({
  config,
  studentName,
  classroom,
  onFinish,
  onExit,
  teacherName = "علي راجحي",
  teacherSignature,
  lessonId = "social-studies",
}) => {
  const isSocial = lessonId === "social-studies";

  // Pick requested number of questions with shuffled answer options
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
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [allParticipants, setAllParticipants] = useState<PodiumParticipant[]>([]);

  const currentQ = questions[currentIdx] || questions[0];
  const autoNextTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Listen to synchronized competition session
  useEffect(() => {
    const unsubscribe = competitionSync.subscribe((session) => {
      if (!session || session.pin !== config.pin) return;

      if (session.status === "finished") {
        if (autoNextTimeoutRef.current) clearTimeout(autoNextTimeoutRef.current);
        setIsFinished(true);
      }

      // If session automatically advanced to the next question, advance this screen too!
      if (
        session.currentQuestionIndex > currentIdx &&
        session.currentQuestionIndex < questions.length
      ) {
        if (autoNextTimeoutRef.current) clearTimeout(autoNextTimeoutRef.current);
        setCurrentIdx(session.currentQuestionIndex);
        setTimeLeft(config.secondsPerQuestion);
        setSelectedOption(null);
        setIsAnswered(false);
      }

      // Collect participants
      const playersList = Object.values(session.players || {});
      if (playersList.length > 0) {
        const mapped = playersList.map((p) => ({
          name: p.name,
          classroom: p.classroom || classroom,
          score: p.name === studentName ? Math.max(score, p.score) : p.score,
          correctAnswers: p.name === studentName ? Math.max(correctCount, p.correctAnswers) : p.correctAnswers,
          totalQuestions: questions.length,
        }));
        setAllParticipants(mapped);
      }
    });

    return () => unsubscribe();
  }, [config.pin, studentName, classroom, score, correctCount, questions.length, currentIdx, config.secondsPerQuestion]);

  // Sync initial student registration into session
  useEffect(() => {
    competitionSync.updatePlayerProgress(config.pin, {
      name: studentName,
      classroom,
      score: 0,
      correctAnswers: 0,
      currentQuestion: 1,
      lastAnsweredQuestionIndex: -1,
      isFinished: false,
    });
  }, [config.pin, studentName, classroom]);

  // Timer effect
  useEffect(() => {
    if (isAnswered || isFinished) return;

    if (timeLeft <= 0) {
      setIsAnswered(true);
      setSelectedOption(null);
      sound.playWrong();

      // Automatically advance to next question after timeout
      if (autoNextTimeoutRef.current) clearTimeout(autoNextTimeoutRef.current);
      autoNextTimeoutRef.current = setTimeout(() => {
        handleNext();
      }, 1500);
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, isAnswered, isFinished]);

  // Cleanup timeout on unmount or question change
  useEffect(() => {
    return () => {
      if (autoNextTimeoutRef.current) clearTimeout(autoNextTimeoutRef.current);
    };
  }, [currentIdx]);

  // Handle option selection -> Instant answer & immediate auto-transition
  const handleSelectOption = (idx: number) => {
    if (isAnswered || isFinished) return;
    sound.playClick();
    setSelectedOption(idx);
    setIsAnswered(true);

    const isCorrect = idx === currentQ.answer;
    let newScore = score;
    let newCorrect = correctCount;

    if (isCorrect) {
      sound.playCorrect();
      const speedBonus = Math.round((timeLeft / config.secondsPerQuestion) * 5);
      const earned = 10 + speedBonus;
      newScore = score + earned;
      newCorrect = correctCount + 1;
      setScore(newScore);
      setCorrectCount(newCorrect);
    } else {
      sound.playWrong();
    }

    // Broadcast updated score and answered status in real-time
    competitionSync.updatePlayerProgress(config.pin, {
      name: studentName,
      classroom,
      score: newScore,
      correctAnswers: newCorrect,
      currentQuestion: currentIdx + 1,
      lastAnsweredQuestionIndex: currentIdx,
      isFinished: false,
    });

    // Automatically transition to the next question immediately after brief 1.2s feedback!
    if (autoNextTimeoutRef.current) clearTimeout(autoNextTimeoutRef.current);
    autoNextTimeoutRef.current = setTimeout(() => {
      handleNext();
    }, 1200);
  };

  // Next question or finish
  const handleNext = () => {
    if (autoNextTimeoutRef.current) clearTimeout(autoNextTimeoutRef.current);
    sound.stopAll();
    sound.playClick();

    if (currentIdx + 1 < questions.length) {
      const nextIdx = currentIdx + 1;
      setCurrentIdx(nextIdx);
      setTimeLeft(config.secondsPerQuestion);
      setSelectedOption(null);
      setIsAnswered(false);

      competitionSync.updatePlayerProgress(config.pin, {
        name: studentName,
        classroom,
        score,
        correctAnswers: correctCount,
        currentQuestion: nextIdx + 1,
        lastAnsweredQuestionIndex: currentIdx,
        isFinished: false,
      });
    } else {
      // Finished all questions!
      setIsFinished(true);

      // Inform synchronization service
      competitionSync.updatePlayerProgress(config.pin, {
        name: studentName,
        classroom,
        score,
        correctAnswers: correctCount,
        currentQuestion: questions.length,
        lastAnsweredQuestionIndex: questions.length - 1,
        isFinished: true,
      });

      // Persist to Teacher records
      onFinish({
        studentName,
        classroom,
        points: score,
        correctCount,
        totalQuestions: questions.length,
      });
    }
  };

  const handleRestart = () => {
    if (autoNextTimeoutRef.current) clearTimeout(autoNextTimeoutRef.current);
    sound.playClick();
    setCurrentIdx(0);
    setTimeLeft(config.secondsPerQuestion);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setCorrectCount(0);
    setIsFinished(false);

    competitionSync.updatePlayerProgress(config.pin, {
      name: studentName,
      classroom,
      score: 0,
      correctAnswers: 0,
      currentQuestion: 1,
      lastAnsweredQuestionIndex: -1,
      isFinished: false,
    });
  };

  // Compile final participants for podium view
  const finalParticipants: PodiumParticipant[] =
    allParticipants.length > 0
      ? allParticipants.map((p) =>
          p.name === studentName
            ? { ...p, score: Math.max(p.score, score), correctAnswers: Math.max(p.correctAnswers, correctCount) }
            : p
        )
      : [
          {
            name: studentName,
            classroom,
            score,
            correctAnswers: correctCount,
            totalQuestions: questions.length,
          },
        ];

  if (!finalParticipants.some((p) => p.name === studentName)) {
    finalParticipants.push({
      name: studentName,
      classroom,
      score,
      correctAnswers: correctCount,
      totalQuestions: questions.length,
    });
  }

  // ----------------------------------------------------
  // FINISHED VIEW (PODIUM: TOP 3 ON TOP, REST BELOW)
  // ----------------------------------------------------
  if (isFinished) {
    return (
      <CompetitionPodiumResult
        title="سباق ملوك المملكة العربية السعودية التفاعلي المباشر"
        classroomLabel={classroom}
        pin={config.pin}
        teacherName={teacherName}
        teacherSignature={teacherSignature}
        participants={finalParticipants}
        onRestart={handleRestart}
        onExit={onExit}
        isTeacherView={false}
      />
    );
  }

  // ----------------------------------------------------
  // ACTIVE QUESTION VIEW
  // ----------------------------------------------------
  const timerPercent = (timeLeft / config.secondsPerQuestion) * 100;
  const isTimeLow = timeLeft <= 5;

  return (
    <div className="mx-auto max-w-3xl space-y-5 animate-pop">
      {/* Top Header Card */}
      <div className="card bg-white p-4 sm:p-5 border-2 border-emerald-100 shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Participant Info */}
          <div className="flex items-center gap-2.5">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-amber-400 to-[#d4a017] text-xl font-black text-[#0b4f3f] shadow-xs">
              📱
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base sm:text-lg font-black text-[#0b4f3f]">
                  {studentName}
                </span>
                <span className="rounded-lg bg-emerald-100 px-2 py-0.5 text-xs font-black text-emerald-800">
                  {classroom}
                </span>
              </div>
              <span className="text-xs font-bold text-slate-400 flex items-center gap-1">
                <Play className="h-3 w-3 text-emerald-600 fill-current" />
                <span>سباق في وقت واحد • رمز: </span>
                <span className="font-black text-[#0f766e] tracking-wider">{config.pin}</span>
              </span>
            </div>
          </div>

          {/* Score & Progress */}
          <div className="flex items-center gap-2">
            <div className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs sm:text-sm font-black text-amber-900">
              ⭐ {score} نقطة
            </div>

            <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs sm:text-sm font-black text-[#0b4f3f]">
              سؤال {currentIdx + 1} / {questions.length}
            </div>

            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onExit();
              }}
              title="خروج من المسابقة"
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-400 hover:text-slate-700 transition cursor-pointer"
            >
              <Home className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Timer Bar */}
        <div className="mt-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="flex items-center gap-1 text-slate-500">
              <Timer className={`h-4 w-4 ${isTimeLow ? "text-rose-500 animate-spin" : "text-amber-500"}`} />
              <span>الوقت المتبقي:</span>
            </span>
            <span
              className={`font-black text-sm ${
                isTimeLow ? "text-rose-600 animate-pulse font-extrabold" : "text-slate-700"
              }`}
            >
              {timeLeft} ثانية
            </span>
          </div>

          <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-all duration-1000 ${
                isTimeLow
                  ? "bg-rose-500"
                  : timeLeft <= 10
                  ? "bg-amber-500"
                  : "bg-emerald-500"
              }`}
              style={{ width: `${timerPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Question Card */}
      <div className="card bg-white p-5 sm:p-8 border-2 border-emerald-200 shadow-xl space-y-6">
        <div>
          <span className="inline-block rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-black text-emerald-800 mb-2">
            السؤال {currentIdx + 1}
          </span>
          <h3 className="text-xl sm:text-2xl font-black text-[#0b4f3f] leading-snug">
            {currentQ.prompt}
          </h3>
        </div>

        {/* Options */}
        <div className="grid gap-3 sm:grid-cols-2">
          {currentQ.options.map((opt, idx) => {
            const isChosen = selectedOption === idx;
            let style =
              "border-emerald-200 bg-white text-slate-800 hover:border-emerald-400 hover:bg-[#e6f6f3]";

            if (isAnswered) {
              if (idx === currentQ.answer) {
                style = "border-emerald-500 bg-emerald-500 text-white shadow-md";
              } else if (isChosen) {
                style = "border-rose-500 bg-rose-500 text-white shadow-md";
              } else {
                style = "border-slate-200 bg-slate-50 text-slate-400 opacity-60";
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={isAnswered}
                onClick={() => handleSelectOption(idx)}
                className={`rounded-2xl border-2 p-4 text-right text-base sm:text-lg font-black transition active:scale-98 cursor-pointer ${style}`}
              >
                <div className="flex items-center gap-3">
                  <span className="grid h-8 w-8 place-items-center rounded-xl bg-white/20 text-sm font-black border border-current shrink-0">
                    {idx + 1}
                  </span>
                  <span>{opt}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Answer Feedback Banner with Auto-Advance Notice */}
        {isAnswered && (
          <div
            className={`rounded-2xl p-4 animate-pop border-2 ${
              selectedOption === currentQ.answer
                ? "border-emerald-300 bg-emerald-50 text-emerald-950"
                : "border-rose-300 bg-rose-50 text-rose-950"
            }`}
          >
            <div className="flex items-center justify-between gap-2 font-black text-base">
              <div className="flex items-center gap-2">
                {selectedOption === currentQ.answer ? (
                  <>
                    <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0" />
                    <span>إجابة صحيحة يا بطل! 👏</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-5 w-5 text-rose-600 shrink-0" />
                    <span>
                      {selectedOption === null
                        ? "انتهى الوقت المخصص لهذا السؤال ⏰"
                        : "إجابة غير صحيحة، ركز في السؤال القادم!"}
                    </span>
                  </>
                )}
              </div>

              {/* Instant Next Indicator */}
              <span className="text-xs font-black rounded-lg bg-white/70 px-2.5 py-1 text-slate-600 shrink-0 flex items-center gap-1">
                <Sparkles className="h-3 w-3 text-amber-500 animate-spin" />
                <span>جاري الانتقال للسؤال التالي...</span>
              </span>
            </div>
            <p className="mt-1.5 text-xs sm:text-sm font-bold text-slate-700">{currentQ.explain}</p>
          </div>
        )}

        {/* Next Question Button (also available if student wants to skip before timeout) */}
        {isAnswered && (
          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={handleNext}
              className="btn-primary text-base sm:text-lg px-8 py-3.5 shadow-lg cursor-pointer"
            >
              <span>
                {currentIdx + 1 < questions.length
                  ? "السؤال التالي مباشرة ⬅"
                  : "إنهاء السباق وعرض منصة التتويج 🏆"}
              </span>
              <ArrowLeft className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
