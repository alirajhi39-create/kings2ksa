import React, { useState } from "react";
import { COMPETITION_QUESTIONS, shuffleQuestionOptions } from "../../data/hajjLessonData";
import { SOCIAL_STUDIES_COMPETITION_QUESTIONS } from "../../data/socialStudiesLessonData";
import { sound } from "../../utils/soundService";
import { RotateCcw, Home, Sparkles, Check, X } from "lucide-react";
import confetti from "canvas-confetti";

interface WhiteboardQuizProps {
  onExit: () => void;
  lessonId?: "hajj" | "social-studies";
}

export const WhiteboardQuiz: React.FC<WhiteboardQuizProps> = ({
  onExit,
  lessonId = "social-studies",
}) => {
  const isSocial = lessonId === "social-studies";
  const questionsPool = isSocial ? SOCIAL_STUDIES_COMPETITION_QUESTIONS : COMPETITION_QUESTIONS;

  const [questions, setQuestions] = useState(() =>
    [...questionsPool]
      .sort(() => Math.random() - 0.5)
      .map((q) => shuffleQuestionOptions(q))
  );
  const [currentIdx, setCurrentIdx] = useState(0);
  const [teamAScore, setTeamAScore] = useState(0);
  const [teamBScore, setTeamBScore] = useState(0);
  const [teamAName, setTeamAName] = useState(isSocial ? "المجموعة (أ) - فرسان التاريخ" : "المجموعة (أ) - الصفا");
  const [teamBName, setTeamBName] = useState(isSocial ? "المجموعة (ب) - أبطال طويق" : "المجموعة (ب) - المروة");
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [turn, setTurn] = useState<"A" | "B">("A");

  const currentQ = questions[currentIdx] || questions[0];

  const handleReveal = () => {
    sound.playClick();
    setRevealed(true);
  };

  const handleAwardTeam = (team: "A" | "B", correct: boolean) => {
    if (correct) {
      sound.playCorrect();
      if (team === "A") setTeamAScore((prev) => prev + 10);
      else setTeamBScore((prev) => prev + 10);
    } else {
      sound.playWrong();
    }
  };

  const handleNext = () => {
    sound.playClick();
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx((prev) => prev + 1);
      setSelectedOption(null);
      setRevealed(false);
      setTurn((prev) => (prev === "A" ? "B" : "A"));
    } else {
      sound.playComplete();
      try {
        confetti({ particleCount: 100, spread: 80 });
      } catch {
        // ignore
      }
    }
  };

  const handleReset = () => {
    sound.playClick();
    setQuestions(
      [...questionsPool]
        .sort(() => Math.random() - 0.5)
        .map((q) => shuffleQuestionOptions(q))
    );
    setCurrentIdx(0);
    setTeamAScore(0);
    setTeamBScore(0);
    setSelectedOption(null);
    setRevealed(false);
    setTurn("A");
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 animate-pop">
      {/* Top Banner */}
      <div className="card bg-gradient-to-r from-[#064e3b] to-[#059669] p-5 text-white shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-black">
            👥 مسابقة السبورة التفاعلية
          </span>
          <h2 className="text-xl sm:text-2xl font-black mt-1">
            تحدي المجموعتين في درس ملوك المملكة العربية السعودية
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1.5 rounded-xl border border-white/30 bg-white/10 px-3 py-2 text-xs sm:text-sm font-bold text-white hover:bg-white/20 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>إعادة تصفير</span>
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onExit();
            }}
            className="flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs sm:text-sm font-black text-[#0b4f3f] hover:bg-emerald-50 cursor-pointer"
          >
            <Home className="h-4 w-4" />
            <span>رجوع للوحة</span>
          </button>
        </div>
      </div>

      {/* 2 Teams Scoreboard */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Team A */}
        <div
          className={`card p-5 border-3 transition ${
            turn === "A"
              ? "border-emerald-500 bg-emerald-50/70 shadow-lg ring-4 ring-emerald-300/40"
              : "border-slate-200 bg-white"
          }`}
        >
          <div className="flex items-center justify-between">
            <input
              type="text"
              value={teamAName}
              onChange={(e) => setTeamAName(e.target.value)}
              className="text-lg font-black text-[#0b4f3f] bg-transparent outline-none focus:border-b-2 border-emerald-500"
            />
            {turn === "A" && (
              <span className="rounded-full bg-emerald-600 px-3 py-0.5 text-xs font-black text-white animate-pulse">
                الدور الحالي 🎯
              </span>
            )}
          </div>
          <div className="mt-4 flex items-center justify-between">
            <span className="text-4xl font-black text-[#0f766e]">{teamAScore} نقطة</span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => handleAwardTeam("A", true)}
                className="rounded-xl bg-emerald-600 p-2.5 text-white hover:bg-emerald-700 transition cursor-pointer"
                title="+10 نقاط"
              >
                <Check className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => handleAwardTeam("A", false)}
                className="rounded-xl bg-rose-600 p-2.5 text-white hover:bg-rose-700 transition cursor-pointer"
                title="إجابة خاطئة"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Team B */}
        <div
          className={`card p-5 border-3 transition ${
            turn === "B"
              ? "border-amber-500 bg-amber-50/70 shadow-lg ring-4 ring-amber-300/40"
              : "border-slate-200 bg-white"
          }`}
        >
          <div className="flex items-center justify-between">
            <input
              type="text"
              value={teamBName}
              onChange={(e) => setTeamBName(e.target.value)}
              className="text-lg font-black text-amber-950 bg-transparent outline-none focus:border-b-2 border-amber-500"
            />
            {turn === "B" && (
              <span className="rounded-full bg-amber-600 px-3 py-0.5 text-xs font-black text-white animate-pulse">
                الدور الحالي 🎯
              </span>
            )}
          </div>
          <div className="mt-4 flex items-center justify-between">
            <span className="text-4xl font-black text-amber-700">{teamBScore} نقطة</span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => handleAwardTeam("B", true)}
                className="rounded-xl bg-emerald-600 p-2.5 text-white hover:bg-emerald-700 transition cursor-pointer"
                title="+10 نقاط"
              >
                <Check className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => handleAwardTeam("B", false)}
                className="rounded-xl bg-rose-600 p-2.5 text-white hover:bg-rose-700 transition cursor-pointer"
                title="إجابة خاطئة"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Question Card */}
      <div className="card bg-white p-6 sm:p-10 border-2 border-emerald-200 shadow-xl space-y-6">
        <div className="flex items-center justify-between border-b border-emerald-100 pb-3">
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-black text-emerald-900">
            السؤال {currentIdx + 1} من {questions.length}
          </span>
          <span className="text-xs font-bold text-slate-500">
            الدور على:{" "}
            <span className="font-black text-[#0b4f3f]">
              {turn === "A" ? teamAName : teamBName}
            </span>
          </span>
        </div>

        <h3 className="text-2xl sm:text-3xl font-black text-[#0b4f3f] leading-snug">
          {currentQ.prompt}
        </h3>

        <div className="grid gap-3 sm:grid-cols-2">
          {currentQ.options.map((opt, idx) => {
            const isSelected = selectedOption === idx;
            const isCorrect = idx === currentQ.answer;

            let btnStyle = "border-slate-200 bg-white text-slate-800 hover:border-emerald-300";
            if (revealed) {
              if (isCorrect) {
                btnStyle = "border-emerald-500 bg-emerald-500 text-white shadow-md";
              } else if (isSelected) {
                btnStyle = "border-rose-500 bg-rose-500 text-white";
              }
            } else if (isSelected) {
              btnStyle = "border-[#0f766e] bg-[#e6f6f3] text-[#0b4f3f]";
            }

            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  sound.playClick();
                  setSelectedOption(idx);
                }}
                className={`rounded-2xl border-2 p-5 text-right text-lg sm:text-xl font-black transition cursor-pointer ${btnStyle}`}
              >
                <div className="flex items-center gap-3">
                  <span className="grid h-8 w-8 place-items-center rounded-xl bg-white/20 border border-current text-sm font-black">
                    {idx + 1}
                  </span>
                  <span>{opt}</span>
                </div>
              </button>
            );
          })}
        </div>

        {revealed && (
          <div className="rounded-2xl bg-emerald-50 p-4 border border-emerald-200 text-emerald-950 font-bold text-sm">
            💡 {currentQ.explain}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
          {!revealed ? (
            <button
              type="button"
              onClick={handleReveal}
              className="btn-gold text-base px-6 py-3 shadow-md cursor-pointer"
            >
              <Sparkles className="h-5 w-5" />
              <span>كشف الإجابة الصحيحة</span>
            </button>
          ) : (
            <div />
          )}

          <button
            type="button"
            onClick={handleNext}
            className="btn-primary text-base sm:text-lg px-8 py-3.5 shadow-md cursor-pointer ml-auto"
          >
            <span>السؤال التالي ⬅</span>
          </button>
        </div>
      </div>
    </div>
  );
};
