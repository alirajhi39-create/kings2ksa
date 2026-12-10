import React, { useState, useEffect } from "react";
import { X, CheckCircle2, RotateCcw, Volume2, Printer, Award } from "lucide-react";
import { sound } from "../../utils/soundService";
import { shuffleQuestionOptions } from "../../data/hajjLessonData";
import confetti from "canvas-confetti";

interface FinalAssessmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentName?: string;
  classroom?: string;
  onSaveAssessmentScore?: (score: number, maxScore: number) => void;
}

interface AssessmentQuestion {
  id: number;
  prompt: string;
  options: string[];
  answer: number;
  explain: string;
  source: string;
}



const SOCIAL_STUDIES_ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  {
    id: 1,
    prompt: "السؤال الأول: بِمَ تتميز المملكة العربية السعودية والأسرة المالكة (آل سعود) في نظام الحكم؟",
    options: [
      "تحكم بالشريعة الإسلامية، وتعمل لتنمية البلاد ورُقِيّها، وخدمة الإسلام والمسلمين والحرمين الشريفين.",
      "الاعتماد على القوانين الوضعية التجارية فقط دون عناية بالشريعة.",
      "الانعزال عن قضايا الأمة الإسلامية والعربية.",
    ],
    answer: 0,
    explain: "تتميز المملكة بأن دستورها كتاب الله وسنة رسوله، وتعمل قيادتها لخدمة الإسلام وتنمية الوطن والمواطنين.",
    source: "كتاب الدراسات الاجتماعية ص ٩٦",
  },
  {
    id: 2,
    prompt: "السؤال الثاني: في أي عام وُلد الملك خالد بن عبدالعزيز، وما الهيئة الكبرى التي أُسست في عهده؟",
    options: [
      "وُلد عام 1331هـ، وتأسست الهيئة الملكية لمدينتي الجبيل وينبع الصناعيتين.",
      "وُلد عام 1350هـ، وتأسست السكك الحديدية القديمة.",
      "وُلد عام 1320هـ، وأُنشئت جامعة واحدة فقط.",
    ],
    answer: 0,
    explain: "وُلد الملك خالد بالرياض 1331هـ وأسس الهيئة الملكية للجبيل وينبع لتقود النهضة الصناعية الكبرى.",
    source: "كتاب الدراسات الاجتماعية ص ٩٦ – ٩٧",
  },
  {
    id: 3,
    prompt: "السؤال الثالث: ما اللقب الشريف الذي اتخذه الملك فهد بن عبدالعزيز بدلاً من صاحب الجلالة عام 1407هـ؟",
    options: [
      "خادم الحرمين الشريفين",
      "رائد السلام العربي",
      "زعيم النهضة الشرقية",
    ],
    answer: 0,
    explain: "اتخذ الملك فهد لقب (خادم الحرمين الشريفين) اعتزازاً بشرف خدمة الحرمين الشريفين وقاصديهما.",
    source: "كتاب الدراسات الاجتماعية ص ٩٨",
  },
  {
    id: 4,
    prompt: "السؤال الرابع: وضّح بعض حقوق الراعي (الملك ولي الأمر) على رعيته كما تقتضيه الشريعة الإسلامية:",
    options: [
      "السمع والطاعة في غير معصية الله، والدعاء له بالتوفيق والسداد، وبذل النصح الصادق، والالتفاف حول القيادة.",
      "إهمال النصيحة وعدم الاهتمام بالشأن الوطني العام.",
      "التشكيك وبث الشائعات وعدم التعاون مع ولي الأمر.",
    ],
    answer: 0,
    explain: "حقوق ولي الأمر الشرعية: السمع والطاعة بالمعروف، الدعاء له، والنصيحة الصادقة، والاجتماع والائتلاف.",
    source: "كتاب الدراسات الاجتماعية ص ١٠١",
  },
];

export const FinalAssessmentModal: React.FC<FinalAssessmentModalProps> = ({
  isOpen,
  onClose,
  studentName = "الطالب المتميز",
  classroom = "الصف السادس الابتدائي",
  onSaveAssessmentScore,
}) => {
  const baseQuestions = SOCIAL_STUDIES_ASSESSMENT_QUESTIONS;

  const [questions, setQuestions] = useState<AssessmentQuestion[]>(() =>
    baseQuestions.map((q) => shuffleQuestionOptions(q))
  );
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [isSpeakingId, setIsSpeakingId] = useState<number | null>(null);

  // Reshuffle every time the modal is opened
  useEffect(() => {
    if (isOpen) {
      sound.stopAll();
      setIsSpeakingId(null);
      setQuestions(baseQuestions.map((q) => shuffleQuestionOptions(q)));
      setSelectedAnswers({});
      setChecked(false);
      setIsFinished(false);
    } else {
      sound.stopAll();
      setIsSpeakingId(null);
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      sound.stopAll();
    };
  }, []);

  if (!isOpen) return null;

  const totalQuestions = questions.length;
  const answeredCount = Object.keys(selectedAnswers).length;

  const handleSelectOption = (qId: number, optIdx: number) => {
    if (checked) return;
    sound.playClick();
    setSelectedAnswers((prev) => ({ ...prev, [qId]: optIdx }));
  };

  const handleTTS = (q: AssessmentQuestion) => {
    if (isSpeakingId === q.id) {
      sound.stopAll();
      setIsSpeakingId(null);
    } else {
      sound.stopAll();
      setIsSpeakingId(q.id);
      const textToRead = `${q.prompt}. ${q.options.join(". ")}`;
      sound.speak(textToRead, () => setIsSpeakingId((curr) => (curr === q.id ? null : curr)));
    }
  };

  const handleCheckAnswers = () => {
    sound.stopAll();
    setIsSpeakingId(null);

    if (answeredCount < totalQuestions) {
      alert("يرجى الإجابة عن جميع أسئلة التقويم أولاً!");
      return;
    }

    setChecked(true);
    let correct = 0;
    questions.forEach((q) => {
      if (selectedAnswers[q.id] === q.answer) correct++;
    });

    const isFullMark = correct === totalQuestions;
    if (isFullMark) {
      sound.playComplete();
      try {
        confetti({ particleCount: 100, spread: 80 });
      } catch {
        // ignore
      }
    } else {
      sound.playCorrect();
    }

    setIsFinished(true);
    if (onSaveAssessmentScore) {
      onSaveAssessmentScore(correct * 5, totalQuestions * 5);
    }
  };

  const handleReset = () => {
    sound.stopAll();
    setIsSpeakingId(null);
    sound.playClick();
    setQuestions(baseQuestions.map((q) => shuffleQuestionOptions(q)));
    setSelectedAnswers({});
    setChecked(false);
    setIsFinished(false);
  };

  const handleCloseModal = () => {
    sound.stopAll();
    setIsSpeakingId(null);
    onClose();
  };

  const correctCount = questions.filter(
    (q) => selectedAnswers[q.id] === q.answer
  ).length;
  const score = correctCount * 5; // 20 max
  const maxScore = totalQuestions * 5;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 backdrop-blur-xs animate-pop">
      <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col rounded-3xl bg-white shadow-2xl border-2 border-emerald-200 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-emerald-100 bg-[#064e3b] px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <Award className="h-6 w-6 text-amber-300" />
            <div>
              <h3 className="text-lg sm:text-xl font-black">
                📝 التقويم الختامي البسيط — ملوك المملكة العربية السعودية
              </h3>
              <p className="text-xs text-emerald-200 font-bold">
                كتاب الدراسات الاجتماعية • الصف السادس الابتدائي • ص ٩٦ – ١٠١
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleCloseModal}
            className="rounded-xl bg-white/10 p-2 text-white hover:bg-white/20 transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-5 sm:p-8 space-y-6 bg-[#fdfbf7]">
          {/* Summary Banner if Finished */}
          {isFinished && (
            <div className="rounded-3xl border-2 border-amber-300 bg-gradient-to-r from-amber-50 via-white to-emerald-50 p-6 text-center shadow-md animate-pop space-y-3">
              <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-[#d4a017] text-3xl shadow-sm text-[#064e3b]">
                ⭐
              </div>
              <h4 className="text-xl sm:text-2xl font-black text-[#064e3b]">
                نتيجة التقويم الختامي للطالب: {studentName} ({classroom})
              </h4>
              <p className="text-base font-bold text-slate-600">
                حصلت على:{" "}
                <span className="text-2xl font-black text-[#0f766e]">
                  {score} من {maxScore} نقطة
                </span>{" "}
                ({correctCount} من {totalQuestions} إجابات صحيحة)
              </p>

              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="btn-gold py-2 px-5 text-xs sm:text-sm shadow-sm cursor-pointer"
                >
                  <Printer className="h-4 w-4" />
                  <span>🖨️ طباعة بطاقة إتقان التقويم</span>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="btn-ghost py-2 px-4 text-xs sm:text-sm cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>إعادة المحاولة</span>
                </button>
              </div>
            </div>
          )}

          {/* Questions List */}
          <div className="space-y-5">
            {questions.map((q, idx) => {
              const userChoice = selectedAnswers[q.id];
              const isCorrect = checked && userChoice === q.answer;

              return (
                <div
                  key={q.id}
                  className={`rounded-2xl border-2 p-5 bg-white transition shadow-xs ${
                    checked
                      ? isCorrect
                        ? "border-emerald-400 bg-emerald-50/40"
                        : "border-rose-300 bg-rose-50/40"
                      : "border-emerald-100"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-start gap-2.5">
                      <span className="grid h-7 w-7 place-items-center rounded-xl bg-emerald-100 text-xs font-black text-[#064e3b] shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <div>
                        <h4 className="text-base sm:text-lg font-black text-[#064e3b] leading-snug">
                          {q.prompt}
                        </h4>
                        <span className="text-[11px] font-bold text-slate-400 block mt-0.5">
                          {q.source}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleTTS(q)}
                      title="استمع للسؤال"
                      className={`shrink-0 rounded-xl border p-2 text-xs font-bold transition cursor-pointer ${
                        isSpeakingId === q.id
                          ? "border-rose-400 bg-rose-50 text-rose-600 animate-pulse"
                          : "border-emerald-200 bg-emerald-50 text-[#0f766e] hover:bg-emerald-100"
                      }`}
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Options */}
                  <div className="space-y-2.5">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = userChoice === optIdx;
                      let optionStyle =
                        "border-slate-200 bg-white text-slate-800 hover:border-emerald-300 hover:bg-[#e6f6f3]/40";

                      if (checked) {
                        if (optIdx === q.answer) {
                          optionStyle = "border-emerald-500 bg-emerald-500 text-white shadow-xs";
                        } else if (isSelected) {
                          optionStyle = "border-rose-400 bg-rose-500 text-white shadow-xs";
                        } else {
                          optionStyle = "border-slate-200 bg-slate-50 text-slate-400 opacity-60";
                        }
                      } else if (isSelected) {
                        optionStyle = "border-[#064e3b] bg-[#e6f6f3] text-[#064e3b] font-black";
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={checked}
                          onClick={() => handleSelectOption(q.id, optIdx)}
                          className={`w-full rounded-xl border-2 p-3.5 text-right text-sm sm:text-base font-bold transition cursor-pointer flex items-center gap-3 ${optionStyle}`}
                        >
                          <span className="grid h-6 w-6 place-items-center rounded-lg border border-current text-xs font-black shrink-0">
                            {optIdx === 0 ? "أ" : optIdx === 1 ? "ب" : "ج"}
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Feedback explanation if checked */}
                  {checked && (
                    <div
                      className={`mt-3 rounded-xl p-3 text-xs sm:text-sm font-bold ${
                        isCorrect
                          ? "bg-emerald-100/70 text-emerald-950"
                          : "bg-rose-100/70 text-rose-950"
                      }`}
                    >
                      {isCorrect ? "✅ أحسنت! " : "❌ إجابة غير دقيقة! "}
                      {q.explain}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between border-t border-emerald-100 bg-[#fdfbf7] p-4">
          <div className="text-xs font-bold text-slate-500">
            تمت الإجابة عن: <span className="font-black text-[#064e3b]">{answeredCount}</span> من{" "}
            {totalQuestions} أسئلة
          </div>

          <div className="flex items-center gap-2">
            {!checked ? (
              <button
                type="button"
                onClick={handleCheckAnswers}
                className="btn-primary text-sm py-2.5 px-6 shadow-md cursor-pointer flex items-center gap-1.5"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>تصحيح التقويم واعتماد الدرجة</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleReset}
                className="btn-ghost text-sm py-2 px-4 cursor-pointer"
              >
                <span>إعادة التقويم</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleCloseModal}
              className="btn-ghost text-sm py-2 px-4 cursor-pointer"
            >
              إغلاق
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
