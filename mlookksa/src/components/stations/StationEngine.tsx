import React, { useState, useEffect } from "react";
import {
  StationData,
  QuestionMCQ,
  SUCCESS_MESSAGES,
  RETRY_MESSAGES,
  shuffleArray,
  shuffleQuestionOptions,
} from "../../data/hajjLessonData";
import { sound } from "../../utils/soundService";
import { Volume2, CheckCircle2, RotateCcw, ArrowLeft, ArrowRight, Sparkles } from "lucide-react";

interface StationEngineProps {
  station: StationData;
  stationIndex: number;
  totalStations: number;
  onCompleteStation: (stationId: number, earnedPoints: number, firstTry: boolean) => void;
  onNextStation: () => void;
  onPrevStation?: () => void;
  isAlreadyCompleted: boolean;
  earnedPoints?: number;
}

export const StationEngine: React.FC<StationEngineProps> = ({
  station,
  stationIndex,
  totalStations,
  onCompleteStation,
  onNextStation,
  onPrevStation,
  isAlreadyCompleted,
  earnedPoints,
}) => {
  // Common states
  const [activeAudioKey, setActiveAudioKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; isSuccess: boolean } | null>(null);
  const [firstTry, setFirstTry] = useState(true);

  // MCQ Station states (Stations 1, 6, 11)
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [shuffledQuestions, setShuffledQuestions] = useState<QuestionMCQ[]>([]);
  const [selectedOptions, setSelectedOptions] = useState<Record<number, number>>({});
  const [answeredQuestions, setAnsweredQuestions] = useState<Record<number, boolean>>({});

  // Order Station states (Stations 3, 5)
  const [orderedSlots, setOrderedSlots] = useState<(string | null)[]>([]);
  const [remainingPool, setRemainingPool] = useState<string[]>([]);
  const [orderChecked, setOrderChecked] = useState(false);

  // Fill in blanks states (Stations 8, 12)
  const [shuffledBank, setShuffledBank] = useState<string[]>([]);
  const [filledBlanks, setFilledBlanks] = useState<Record<number, string>>({});
  const [lockedBlanks, setLockedBlanks] = useState<Record<number, boolean>>({});
  const [activeTargetBlank, setActiveTargetBlank] = useState<number | null>(0);
  const [shakingBlanks, setShakingBlanks] = useState<number[]>([]);
  const [fillChecked, setFillChecked] = useState(false);

  // True/False states (Station 10)
  const [tfAnswers, setTfAnswers] = useState<Record<number, boolean>>({});
  const [tfChecked, setTfChecked] = useState(false);

  // Completed status in current interaction
  const [stationSolved, setStationSolved] = useState(isAlreadyCompleted);

  // Reset internal states on station change - stops any previous audio!
  useEffect(() => {
    sound.stopAll();
    setActiveAudioKey(null);
    setFeedback(null);
    setFirstTry(true);
    setCurrentQIndex(0);
    setSelectedOptions({});
    setAnsweredQuestions({});
    setOrderChecked(false);
    setFillChecked(false);
    setTfAnswers({});
    setTfChecked(false);
    setStationSolved(isAlreadyCompleted);

    if (station.questions && station.questions.length > 0) {
      setShuffledQuestions(station.questions.map((q) => shuffleQuestionOptions(q)));
    } else {
      setShuffledQuestions([]);
    }

    if (station.type === "order" && station.orderData) {
      const original = [...station.orderData.chunks];
      // Shuffle pool
      setRemainingPool(shuffleArray(original));
      setOrderedSlots(new Array(original.length).fill(null));
    }

    if (station.type === "fill" && station.fillData) {
      setFilledBlanks({});
      setLockedBlanks({});
      setActiveTargetBlank(0);
      setShakingBlanks([]);
      setFillChecked(false);
      setShuffledBank(shuffleArray(station.fillData.bank));
    }

    return () => {
      sound.stopAll();
      setActiveAudioKey(null);
    };
  }, [station.id, isAlreadyCompleted]);

  // Audio helper: stops any playing sound before starting another or toggles off if same sound is clicked!
  const handleTTS = (textToRead?: string, customKey?: string) => {
    const text = textToRead || station.tts || station.intro || station.title;
    if (!text) return;
    const audioKey = customKey || `station-${station.id}`;

    if (activeAudioKey === audioKey) {
      sound.stopAll();
      setActiveAudioKey(null);
    } else {
      sound.stopAll();
      setActiveAudioKey(audioKey);
      sound.playCustomOrSpeak(audioKey, text, () => {
        setActiveAudioKey((curr) => (curr === audioKey ? null : curr));
      });
    }
  };

  // Trigger positive feedback & complete station
  const triggerSuccess = (customSuccessMsg?: string) => {
    sound.playCorrect();
    setStationSolved(true);
    const randomMsg =
      customSuccessMsg || SUCCESS_MESSAGES[Math.floor(Math.random() * SUCCESS_MESSAGES.length)];
    setFeedback({ text: randomMsg, isSuccess: true });
    onCompleteStation(station.id, station.maxPoints, firstTry);
  };

  // Trigger retry feedback
  const triggerRetry = (customRetryMsg?: string) => {
    sound.playWrong();
    setFirstTry(false);
    const randomMsg =
      customRetryMsg || RETRY_MESSAGES[Math.floor(Math.random() * RETRY_MESSAGES.length)];
    setFeedback({ text: randomMsg, isSuccess: false });
  };

  /* ----------------------------------------------------
   * STATION TYPE 1: MCQ (Stations 1, 6, 11)
   * --------------------------------------------------- */
  const renderMCQ = () => {
    const qList = shuffledQuestions.length > 0 ? shuffledQuestions : station.questions || [];
    if (qList.length === 0) return null;
    const q = qList[currentQIndex];
    const userChoice = selectedOptions[currentQIndex];
    const isAnswered = answeredQuestions[currentQIndex];
    const isCorrect = userChoice === q.answer;

    const handleSelectOption = (idx: number) => {
      if (isAnswered) return;
      sound.playClick();
      setSelectedOptions((prev) => ({ ...prev, [currentQIndex]: idx }));
      setAnsweredQuestions((prev) => ({ ...prev, [currentQIndex]: true }));

      if (idx === q.answer) {
        sound.playCorrect();
        const nextQIndex = currentQIndex + 1;
        if (nextQIndex < qList.length) {
          setFeedback({ text: "أَحْسَنْتَ! إِجَابَةٌ صَحِيحَةٌ 👏", isSuccess: true });
        } else {
          // All questions solved
          triggerSuccess();
        }
      } else {
        triggerRetry("إجابة غير صحيحة، حاول مجدداً!");
      }
    };

    const handleRetryQuestion = () => {
      sound.playClick();
      setAnsweredQuestions((prev) => ({ ...prev, [currentQIndex]: false }));
      setSelectedOptions((prev) => {
        const copy = { ...prev };
        delete copy[currentQIndex];
        return copy;
      });
      // Reshuffle options for this question on retry
      setShuffledQuestions((prev) => {
        if (!station.questions?.[currentQIndex]) return prev;
        const copy = [...prev];
        copy[currentQIndex] = shuffleQuestionOptions(station.questions[currentQIndex]);
        return copy;
      });
      setFeedback(null);
    };

    return (
      <div className="space-y-6">
        {/* Intro text / Passage */}
        {station.intro && (
          <div className="rounded-2xl border border-emerald-200 bg-[#e6f6f3]/60 p-5 leading-relaxed text-slate-800 text-base sm:text-lg font-bold">
            <p>{station.intro}</p>
          </div>
        )}

        {/* Multi-question tracker if > 1 */}
        {qList.length > 1 && (
          <div className="flex items-center justify-between border-b border-emerald-100 pb-3">
            <span className="font-black text-[#0b4f3f] text-sm">
              السؤال {currentQIndex + 1} من {qList.length}
            </span>
            <div className="flex gap-1.5">
              {qList.map((_, i) => (
                <div
                  key={i}
                  className={`h-2.5 w-8 rounded-full transition ${
                    i === currentQIndex
                      ? "bg-[#0f766e]"
                      : answeredQuestions[i]
                      ? "bg-emerald-300"
                      : "bg-slate-200"
                  }`}
                />
              ))}
            </div>
          </div>
        )}

        {/* Question Prompt with Audio Button */}
        <div className="rounded-2xl border-2 border-emerald-200 bg-white p-5 shadow-xs">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-lg sm:text-xl font-black text-[#0b4f3f] leading-snug">
              {q.prompt}
            </h3>
            <button
              type="button"
              onClick={() =>
                handleTTS(
                  `${q.prompt}. الخيارات: ${q.options.join("، ")}`,
                  `station-${station.id}-q${currentQIndex + 1}`
                )
              }
              className={`shrink-0 rounded-xl border p-2 text-xs font-bold transition cursor-pointer ${
                activeAudioKey === `station-${station.id}-q${currentQIndex + 1}`
                  ? "border-rose-400 bg-rose-50 text-rose-600 animate-pulse"
                  : "border-emerald-300 bg-emerald-50 text-[#0f766e] hover:bg-emerald-100"
              }`}
              title={
                activeAudioKey === `station-${station.id}-q${currentQIndex + 1}`
                  ? "إيقاف الصوت"
                  : "استمع للسؤال والخيارات"
              }
            >
              <Volume2 className="h-4 w-4" />
            </button>
          </div>

          {/* Options Grid */}
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {q.options.map((opt, idx) => {
              const isSelected = userChoice === idx;
              let btnStyle =
                "border-emerald-200 bg-white text-slate-800 hover:border-emerald-400 hover:bg-[#e6f6f3]/50";

              if (isAnswered) {
                if (idx === q.answer) {
                  btnStyle = "border-emerald-500 bg-emerald-500 text-white shadow-md";
                } else if (isSelected) {
                  btnStyle = "border-rose-500 bg-rose-500 text-white shadow-md";
                } else {
                  btnStyle = "border-slate-200 bg-slate-50 text-slate-400 opacity-60";
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleSelectOption(idx)}
                  className={`cursor-pointer rounded-2xl border-2 p-4 text-right text-base sm:text-lg font-black transition active:scale-98 ${btnStyle}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="grid h-8 w-8 place-items-center rounded-xl bg-white/20 text-sm font-black border border-current">
                      {idx + 1}
                    </span>
                    <span>{opt}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Explanation if answered */}
          {isAnswered && (
            <div
              className={`mt-4 rounded-xl p-4 text-sm font-bold ${
                isCorrect
                  ? "bg-emerald-50 border border-emerald-200 text-emerald-900"
                  : "bg-rose-50 border border-rose-200 text-rose-900"
              }`}
            >
              <p>
                {isCorrect ? "✅ " : "❌ "}
                {q.explain}
              </p>
            </div>
          )}

          {/* Next question / Retry */}
          {isAnswered && (
            <div className="mt-4 flex items-center justify-between pt-2">
              {!isCorrect ? (
                <button
                  type="button"
                  onClick={handleRetryQuestion}
                  className="btn-ghost text-sm py-2 px-4 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>إعادة المحاولة</span>
                </button>
              ) : (
                currentQIndex < qList.length - 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      sound.stopAll();
                      setActiveAudioKey(null);
                      sound.playClick();
                      setCurrentQIndex((prev) => prev + 1);
                      setFeedback(null);
                    }}
                    className="btn-primary text-sm py-2 px-5 cursor-pointer ml-auto"
                  >
                    <span>السؤال التالي ⬅</span>
                  </button>
                )
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  /* ----------------------------------------------------
   * STATION TYPE 2: LEARN (Stations 2, 4, 7, 9)
   * --------------------------------------------------- */
  const renderLearn = () => {
    return (
      <div className="space-y-6">
        {station.blocks?.map((block, idx) => {
          if (block.kind === "highlight") {
            return (
              <div
                key={idx}
                className="rounded-2xl border-2 border-emerald-300 bg-gradient-to-r from-emerald-50 to-[#e6f6f3] p-6 text-center shadow-xs"
              >
                {block.title && (
                  <span className="inline-block rounded-full bg-[#0f766e] px-4 py-1 text-xs font-black text-white mb-2">
                    {block.title}
                  </span>
                )}
                <p className="text-xl sm:text-2xl font-black text-[#0b4f3f] leading-relaxed">
                  {block.text}
                </p>
              </div>
            );
          }

          if (block.kind === "quran") {
            return (
              <div
                key={idx}
                className="relative rounded-3xl border-3 border-[#d4a017] bg-[#fffdf5] p-6 sm:p-8 text-center shadow-md"
              >
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#d4a017] text-[#0b4f3f] text-xs font-black px-4 py-0.5 rounded-full">
                  📖 دليل وجوب الحج من القرآن الكريم
                </div>
                <p className="font-amiri text-2xl sm:text-4xl font-extrabold text-[#0b4f3f] leading-loose">
                  {block.text}
                </p>
                {block.source && (
                  <p className="mt-3 text-xs sm:text-sm font-extrabold text-amber-800">
                    {block.source}
                  </p>
                )}
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => handleTTS(block.text, `station-${station.id}-quran`)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-black transition cursor-pointer ${
                      activeAudioKey === `station-${station.id}-quran`
                        ? "border-rose-400 bg-rose-50 text-rose-700 animate-pulse"
                        : "border-amber-300 bg-amber-100/70 text-amber-950 hover:bg-amber-200"
                    }`}
                  >
                    <Volume2 className="h-4 w-4" />
                    <span>{activeAudioKey === `station-${station.id}-quran` ? "إيقاف التلاوة" : "تلاوة الآية الكريمة"}</span>
                  </button>
                </div>
              </div>
            );
          }

          if (block.kind === "hadith") {
            return (
              <div
                key={idx}
                className="rounded-3xl border-2 border-emerald-300 bg-emerald-50/60 p-6 sm:p-8 text-center shadow-xs"
              >
                <span className="inline-block rounded-full bg-emerald-700 text-white text-xs font-black px-4 py-1 mb-2">
                  ⭐ حديث شريف عن فضل الحج
                </span>
                <p className="font-amiri text-2xl sm:text-3xl font-extrabold text-[#0b4f3f] leading-relaxed">
                  {block.text}
                </p>
                {block.source && (
                  <p className="mt-3 text-xs sm:text-sm font-bold text-slate-500">
                    {block.source}
                  </p>
                )}
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => handleTTS(block.text, `station-${station.id}-hadith`)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-black transition cursor-pointer ${
                      activeAudioKey === `station-${station.id}-hadith`
                        ? "border-rose-400 bg-rose-50 text-rose-700 animate-pulse"
                        : "border-emerald-300 bg-emerald-100/70 text-emerald-950 hover:bg-emerald-200"
                    }`}
                  >
                    <Volume2 className="h-4 w-4" />
                    <span>{activeAudioKey === `station-${station.id}-hadith` ? "إيقاف الصوت" : "استمع للحديث الشريف"}</span>
                  </button>
                </div>
              </div>
            );
          }

          if (block.kind === "list") {
            return (
              <div key={idx} className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs">
                {block.title && (
                  <h4 className="mb-4 text-lg font-black text-[#0b4f3f]">{block.title}</h4>
                )}
                <div className="grid gap-3 sm:grid-cols-2">
                  {block.items?.map((item, itemIdx) => (
                    <div
                      key={itemIdx}
                      className="rounded-xl border border-emerald-100 bg-[#e6f6f3]/40 p-4 text-base font-black text-slate-800 flex items-start gap-2 shadow-xs"
                    >
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          }

          if (block.kind === "hajj-journey") {
            // 4 numbered journey steps for Station 2
            const steps = [
              { num: "١", label: "مَكَّةُ المُكَرَّمَةُ", desc: "التوجه إلى بيت الله الحرام" },
              { num: "٢", label: "أَشْهُرُ الحَجِّ", desc: "في الوقت الذي حدده الله" },
              { num: "٣", label: "أَدَاءُ المَنَاسِكِ", desc: "كالطواف والسعي وعرفة" },
              { num: "٤", label: "تَقَرُّبًا إِلَى اللهِ", desc: "طلباً لمرضاته وثوابه" },
            ];
            return (
              <div key={idx} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {steps.map((st, sIdx) => (
                  <div
                    key={sIdx}
                    className="card p-4 text-center border-2 border-emerald-200 hover:border-[#0f766e] transition group"
                  >
                    <span className="mx-auto mb-2 grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-[#0f766e] to-[#0b4f3f] text-white font-black text-base shadow-xs group-hover:scale-110 transition">
                      {st.num}
                    </span>
                    <h5 className="font-black text-[#0b4f3f] text-sm sm:text-base">
                      {st.label}
                    </h5>
                    <p className="mt-1 text-xs font-bold text-slate-500">{st.desc}</p>
                  </div>
                ))}
              </div>
            );
          }

          if (block.kind === "light") {
            return (
              <div
                key={idx}
                className="rounded-2xl border-2 border-amber-300 bg-amber-50/80 p-5 text-center shadow-xs"
              >
                <span className="inline-block rounded-full bg-amber-600 px-3 py-0.5 text-xs font-black text-white mb-2">
                  💡 إِضَاءَة
                </span>
                <p className="text-lg sm:text-xl font-black text-amber-950 leading-relaxed">
                  {block.text}
                </p>
              </div>
            );
          }

          if (block.kind === "text") {
            return (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-white p-4 text-base font-bold text-slate-700"
              >
                <p>{block.text}</p>
              </div>
            );
          }

          return null;
        })}

        {/* Complete button for learn stations */}
        <div className="pt-2 text-center">
          <button
            type="button"
            onClick={() => triggerSuccess("بَارَكَ اللهُ فِيكَ! فَهِمْتَ الْمَفْهُومَ بِنَجَاحٍ ⭐")}
            className="btn-primary text-base sm:text-lg px-8 py-3.5 shadow-lg cursor-pointer"
          >
            <span>قرأت وفهمت — أتمم المحطة ({station.maxPoints} نقاط)</span>
            <CheckCircle2 className="h-5 w-5" />
          </button>
        </div>
      </div>
    );
  };

  /* ----------------------------------------------------
   * STATION TYPE 3: ORDER (Stations 3, 5)
   * --------------------------------------------------- */
  const renderOrder = () => {
    if (!station.orderData) return null;
    const { prompt, chunks, success } = station.orderData;
    const fontClass = station.font === "amiri" ? "font-amiri text-xl sm:text-2xl" : "text-base sm:text-lg";

    // Slot click: return chunk to pool
    const handleSlotClick = (slotIndex: number) => {
      if (orderChecked) return;
      const chunk = orderedSlots[slotIndex];
      if (!chunk) return;
      sound.playClick();
      const newSlots = [...orderedSlots];
      newSlots[slotIndex] = null;
      setOrderedSlots(newSlots);
      setRemainingPool((prev) => [...prev, chunk]);
      setFeedback(null);
    };

    // Pool chunk click: place into first free slot
    const handlePoolClick = (chunk: string) => {
      if (orderChecked) return;
      const firstFreeIdx = orderedSlots.findIndex((s) => s === null);
      if (firstFreeIdx === -1) return;
      sound.playClick();
      const newSlots = [...orderedSlots];
      newSlots[firstFreeIdx] = chunk;
      setOrderedSlots(newSlots);
      setRemainingPool((prev) => {
        const idx = prev.indexOf(chunk);
        if (idx !== -1) {
          const copy = [...prev];
          copy.splice(idx, 1);
          return copy;
        }
        return prev;
      });
      setFeedback(null);
    };

    // Check answer
    const handleCheckOrder = () => {
      // Check if all slots filled
      if (orderedSlots.some((s) => s === null)) {
        triggerRetry("املأ جميع الخانات بالترتيب أولًا!");
        return;
      }
      const isCorrect = orderedSlots.every((s, i) => s === chunks[i]);
      if (isCorrect) {
        setOrderChecked(true);
        triggerSuccess(success);
      } else {
        setOrderChecked(true);
        triggerRetry("الترتيب غير صحيح، أعد ترتيب البطاقات!");
      }
    };

    const handleResetOrder = () => {
      sound.playClick();
      setOrderedSlots(new Array(chunks.length).fill(null));
      setRemainingPool(shuffleArray(chunks));
      setOrderChecked(false);
      setFeedback(null);
    };

    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs">
          <h3 className="text-lg sm:text-xl font-black text-[#0b4f3f]">{prompt}</h3>
          <p className="mt-1 text-xs font-bold text-slate-500">
            اضغط على البطاقات بالترتيب لتنتقل إلى الخانات أعلاها. اضغط على أي خانة لإعادة البطاقة.
          </p>

          {/* Slots Target Area */}
          <div className="mt-6 space-y-3">
            <span className="text-xs font-black text-slate-500">الترتيب المطلوب:</span>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {orderedSlots.map((slot, sIdx) => {
                const isCorrect = orderChecked && slot === chunks[sIdx];
                const isWrong = orderChecked && slot !== chunks[sIdx];

                return (
                  <div
                    key={sIdx}
                    onClick={() => handleSlotClick(sIdx)}
                    className={`relative min-h-[4rem] rounded-2xl border-2 p-3.5 text-center font-black transition cursor-pointer flex flex-col items-center justify-center ${
                      slot
                        ? isCorrect
                          ? "border-emerald-500 bg-emerald-50 text-emerald-900 shadow-sm"
                          : isWrong
                          ? "border-rose-400 bg-rose-50 text-rose-900"
                          : "border-[#0f766e] bg-[#e6f6f3] text-[#0b4f3f] shadow-xs"
                        : "border-dashed border-slate-300 bg-slate-50 text-slate-400 hover:border-emerald-300"
                    }`}
                  >
                    <span className="absolute top-1.5 right-2 text-[10px] font-black text-slate-400">
                      {sIdx + 1}
                    </span>
                    {slot ? (
                      <span className={fontClass}>{slot}</span>
                    ) : (
                      <span className="text-xs text-slate-400">اضغط بطاقة هنا</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Remaining Word Bank */}
          {remainingPool.length > 0 && (
            <div className="mt-6 rounded-2xl border border-emerald-100 bg-[#fdfbf7] p-4">
              <span className="text-xs font-black text-[#0b4f3f] block mb-2">
                اختر من البطاقات التالية:
              </span>
              <div className="flex flex-wrap gap-2.5">
                {remainingPool.map((chunk, cIdx) => (
                  <button
                    key={cIdx}
                    type="button"
                    onClick={() => handlePoolClick(chunk)}
                    className={`rounded-xl border-2 border-emerald-200 bg-white px-4 py-2.5 font-black text-slate-800 shadow-xs hover:border-[#0f766e] hover:bg-[#e6f6f3] transition active:scale-95 cursor-pointer ${fontClass}`}
                  >
                    {chunk}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={handleResetOrder}
              className="btn-ghost text-sm py-2 px-4 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>إعادة البدء</span>
            </button>

            <button
              type="button"
              onClick={handleCheckOrder}
              className="btn-primary text-base px-6 py-2.5 shadow-md cursor-pointer"
            >
              <span>تحقق من الترتيب</span>
              <CheckCircle2 className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  /* ----------------------------------------------------
   * STATION TYPE 4: FILL IN THE BLANKS (Stations 8, 12)
   * --------------------------------------------------- */
  const renderFill = () => {
    if (!station.fillData) return null;
    const { prompt, lines, bank, success } = station.fillData;
    const fontClass = station.font === "amiri" ? "font-amiri text-xl sm:text-2xl" : "text-base sm:text-lg";

    // Flatten all blanks in lines
    const allBlanks: string[] = [];
    lines.forEach((line) => {
      line.forEach((part) => {
        if (typeof part === "object" && "blank" in part) {
          allBlanks.push(part.blank);
        }
      });
    });

    const usedWords = Object.values(filledBlanks);
    const bankToUse = shuffledBank.length > 0 ? shuffledBank : bank;
    const availableWords = bankToUse.filter((w) => !usedWords.includes(w));
    const allFilled = allBlanks.length > 0 && allBlanks.every((_, idx) => !!filledBlanks[idx]);

    // Active blank calculation: find current target blank or first empty non-locked blank
    const effectiveTargetBlank =
      activeTargetBlank !== null &&
      activeTargetBlank < allBlanks.length &&
      !filledBlanks[activeTargetBlank] &&
      !lockedBlanks[activeTargetBlank]
        ? activeTargetBlank
        : allBlanks.findIndex((_, idx) => !filledBlanks[idx] && !lockedBlanks[idx]);

    // Handle tap on bank word: place directly into the active glowing blank!
    const handleWordClick = (word: string) => {
      if (fillChecked && stationSolved) return;
      if (usedWords.includes(word)) return;

      let targetIdx = effectiveTargetBlank;
      if (targetIdx === -1 || targetIdx === null) {
        targetIdx = allBlanks.findIndex((_, idx) => !filledBlanks[idx] && !lockedBlanks[idx]);
      }

      if (targetIdx === -1 || targetIdx === null) {
        sound.playWrong();
        setFeedback({
          text: "💡 الفَرَاغَاتُ مُمْتَلِئَةٌ — اضْغَطْ عَلَى أَيِّ فَرَاغٍ لِإِرْجَاعِ كَلِمَتِهِ ثُمَّ اخْتَرِ الكَلِمَةَ الجَدِيدَةَ.",
          isSuccess: false,
        });
        return;
      }

      sound.playClick();
      const updated = { ...filledBlanks, [targetIdx]: word };
      setFilledBlanks(updated);
      setShakingBlanks([]);
      setFeedback(null);

      // Advance active blank to the next unfilled blank
      const nextEmpty = allBlanks.findIndex(
        (_, idx) => idx > targetIdx! && !updated[idx] && !lockedBlanks[idx]
      );
      if (nextEmpty !== -1) {
        setActiveTargetBlank(nextEmpty);
      } else {
        const anyEmpty = allBlanks.findIndex((_, idx) => !updated[idx] && !lockedBlanks[idx]);
        setActiveTargetBlank(anyEmpty !== -1 ? anyEmpty : null);
      }
    };

    // Handle tap on blank: return word to bank, or select as active target
    const handleBlankClick = (blankIdx: number) => {
      if (fillChecked && stationSolved) return;
      if (lockedBlanks[blankIdx]) return;

      const currentWord = filledBlanks[blankIdx];
      if (currentWord) {
        sound.playClick();
        const copy = { ...filledBlanks };
        delete copy[blankIdx];
        setFilledBlanks(copy);
        setActiveTargetBlank(blankIdx);
        setShakingBlanks([]);
        setFeedback(null);
      } else {
        sound.playClick();
        setActiveTargetBlank(blankIdx);
        setFeedback({
          text: "💡 اضْغَطْ عَلَى الكَلِمَةِ المُنَاسِبَةِ فِي الأَعْلَى لِتَنْزِلَ فِي هَذَا الفَرَاغِ.",
          isSuccess: true,
        });
      }
    };

    // Drag-and-drop onto a specific blank
    const handleDropOnBlank = (blankIdx: number, droppedWord: string) => {
      if (fillChecked && stationSolved) return;
      if (lockedBlanks[blankIdx]) return;
      if (!droppedWord) return;

      sound.playClick();
      const updated = { ...filledBlanks };
      Object.keys(updated).forEach((k) => {
        if (updated[Number(k)] === droppedWord) {
          delete updated[Number(k)];
        }
      });
      updated[blankIdx] = droppedWord;
      setFilledBlanks(updated);
      setShakingBlanks([]);
      setFeedback(null);

      const nextEmpty = allBlanks.findIndex((_, idx) => !updated[idx] && !lockedBlanks[idx]);
      setActiveTargetBlank(nextEmpty !== -1 ? nextEmpty : null);
    };

    // Check answers
    const handleCheckFill = () => {
      if (!allFilled) {
        triggerRetry("يرجى ملء جميع الفراغات أولًا!");
        return;
      }

      const wrongIndices: number[] = [];
      const newlyLocked: Record<number, boolean> = { ...lockedBlanks };

      allBlanks.forEach((correctWord, idx) => {
        if (filledBlanks[idx] === correctWord) {
          newlyLocked[idx] = true;
        } else {
          wrongIndices.push(idx);
        }
      });

      if (wrongIndices.length === 0) {
        setLockedBlanks(newlyLocked);
        setFillChecked(true);
        triggerSuccess(success);
      } else {
        setLockedBlanks(newlyLocked);
        const cleanedFilled = { ...filledBlanks };
        wrongIndices.forEach((wIdx) => {
          delete cleanedFilled[wIdx];
        });
        setFilledBlanks(cleanedFilled);
        setShakingBlanks(wrongIndices);
        setActiveTargetBlank(wrongIndices[0]);

        const countText =
          wrongIndices.length === 1 ? "كَلِمَةٌ وَاحِدَةٌ" : `${wrongIndices.length} كَلِمَاتٍ`;
        triggerRetry(
          `${countText} فِي غَيْرِ مَكَانِهَا، أُعِيدَتْ إِلَى الأَعْلَى — اضْغَطْ عَلَى الكَلِمَةِ الصَّحِيحَةِ لِتَنْزِلَ فِي الفَرَاغِ.`
        );
      }
    };

    const handleResetFill = () => {
      sound.playClick();
      setFilledBlanks({});
      setLockedBlanks({});
      setActiveTargetBlank(0);
      setShakingBlanks([]);
      setFillChecked(false);
      if (station.fillData) {
        setShuffledBank(shuffleArray(station.fillData.bank));
      }
      setFeedback(null);
    };

    // Render lines with blanks
    let blankCounter = -1;

    return (
      <div className="space-y-6">
        <div className="rounded-3xl border border-emerald-200 bg-white p-5 sm:p-7 shadow-xs">
          <h3 className="text-lg sm:text-xl font-black text-[#0b4f3f]">{prompt}</h3>
          <p className="mt-1 text-xs font-bold text-slate-500">
            اضغط على الكلمة لتنزل مباشرةً في الفراغ المضيء. اضغط على أي فراغ لتحديده أو لإعادة الكلمة.
          </p>

          {/* Word Bank Container */}
          <div className="my-5 rounded-3xl border-2 border-[#d4a017]/50 bg-[#fff8e7] p-5 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs sm:text-sm font-black text-amber-900 flex items-center gap-1.5">
                <span>🧺 الكَلِمَاتُ</span>
                <span>— اضْغَطْ عَلَى الكَلِمَةِ (أَوِ اسْحَبْهَا) لِتَنْزِلَ فِي الفَرَاغِ المَضِيءِ:</span>
              </span>
              <span className="rounded-full bg-amber-200/80 px-2.5 py-0.5 text-xs font-bold text-amber-950">
                {availableWords.length} متبقية
              </span>
            </div>

            <div className="flex min-h-14 flex-wrap items-center justify-center gap-3">
              {availableWords.length === 0 ? (
                <div className="rounded-xl bg-white/80 border border-emerald-200 px-4 py-2 text-xs sm:text-sm font-bold text-emerald-800 animate-pop">
                  ✅ تَمَّتْ تَعْبِئَةُ جَمِيعِ الفَرَاغَاتِ — اضْغَطْ «تَحَقَّقْ مِنَ الإِجَابَةِ» بِالأَسْفَلِ 👇
                </div>
              ) : (
                availableWords.map((word) => (
                  <button
                    key={word}
                    type="button"
                    draggable={true}
                    onDragStart={(e) => {
                      e.dataTransfer.setData("text/plain", word);
                      e.dataTransfer.effectAllowed = "move";
                    }}
                    onClick={() => handleWordClick(word)}
                    className={`cursor-pointer rounded-2xl border-2 border-emerald-200 bg-white px-5 py-2.5 font-extrabold text-[#0b4f3f] shadow-xs transition hover:-translate-y-1 hover:border-[#0f766e] hover:bg-[#e6f6f3] active:scale-95 ${fontClass}`}
                    title="اضغط لتنزل الكلمة في الفراغ المضيء"
                  >
                    {word}
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Text with Blanks */}
          <div className="space-y-4 rounded-3xl border-2 border-emerald-100 bg-[#fffdf9] p-6 leading-[2.6]">
            {lines.map((line, lIdx) => (
              <p key={lIdx} className={`${fontClass} font-bold text-slate-800`}>
                {line.map((part, pIdx) => {
                  if (typeof part === "string") {
                    return <span key={pIdx}>{part}</span>;
                  }
                  blankCounter++;
                  const currentBlankIdx = blankCounter;
                  const word = filledBlanks[currentBlankIdx];
                  const isLocked = lockedBlanks[currentBlankIdx];
                  const isTarget = effectiveTargetBlank === currentBlankIdx && !word && !isLocked;
                  const isShaking = shakingBlanks.includes(currentBlankIdx);

                  return (
                    <button
                      key={pIdx}
                      type="button"
                      disabled={isLocked || (fillChecked && stationSolved)}
                      onDragOver={(e) => {
                        if (!isLocked && !fillChecked) e.preventDefault();
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        const droppedWord = e.dataTransfer.getData("text/plain");
                        if (droppedWord) handleDropOnBlank(currentBlankIdx, droppedWord);
                      }}
                      onClick={() => handleBlankClick(currentBlankIdx)}
                      title={word && !isLocked ? "اضغط لإرجاع الكلمة" : isTarget ? "الفراغ المضيء الحالي" : "اضغط لتحديد هذا الفراغ"}
                      className={`mx-1.5 inline-flex min-w-[7.5rem] items-center justify-center rounded-2xl border-2 px-4 py-1.5 align-middle font-extrabold transition cursor-pointer ${
                        isLocked
                          ? "border-emerald-500 bg-emerald-50 text-emerald-950 font-black shadow-xs"
                          : isShaking
                          ? "animate-shake border-rose-400 bg-rose-50 text-rose-600 shadow-sm"
                          : word
                          ? "border-[#0f766e] bg-[#e6f6f3] text-[#0b4f3f] shadow-xs hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
                          : isTarget
                          ? "animate-pulse-soft border-dashed border-[#d4a017] bg-amber-50 text-amber-700 shadow-sm ring-2 ring-amber-300/40"
                          : "border-dashed border-slate-300 bg-slate-50 text-slate-400 hover:border-emerald-400 hover:bg-emerald-50/50"
                      }`}
                    >
                      {word ? (
                        <span className="flex items-center gap-1">
                          {isLocked && <span className="text-emerald-600 text-xs">✓</span>}
                          <span>{word}</span>
                        </span>
                      ) : isTarget ? (
                        <span className="text-xs font-black text-amber-800 animate-pulse">👈 هُنَا</span>
                      ) : (
                        <span className="text-xs text-slate-400">………</span>
                      )}
                    </button>
                  );
                })}
              </p>
            ))}
          </div>

          {/* Action buttons */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={handleResetFill}
              className="btn-ghost text-sm py-2 px-4 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>إعادة البدء</span>
            </button>

            <button
              type="button"
              disabled={!allFilled}
              onClick={handleCheckFill}
              className={`text-base px-6 py-2.5 shadow-md cursor-pointer transition flex items-center gap-2 rounded-xl font-black ${
                allFilled
                  ? "bg-[#0f766e] text-white hover:bg-[#0b4f3f] active:scale-95 shadow-lg"
                  : "bg-slate-200 text-slate-400 cursor-not-allowed opacity-70"
              }`}
            >
              <CheckCircle2 className="h-5 w-5" />
              <span>تحقق من الإجابة</span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  /* ----------------------------------------------------
   * STATION TYPE 5: TRUE / FALSE (Station 10)
   * --------------------------------------------------- */
  const renderTrueFalse = () => {
    if (!station.tfData) return null;
    const { prompt, statements } = station.tfData;

    const handleAnswerTF = (stmtIdx: number, val: boolean) => {
      sound.playClick();
      setTfAnswers((prev) => ({ ...prev, [stmtIdx]: val }));
      setFeedback(null);
    };

    const handleCheckTF = () => {
      if (Object.keys(tfAnswers).length < statements.length) {
        triggerRetry("أجب عن جميع العبارات بصح أو خطأ أولاً!");
        return;
      }

      setTfChecked(true);
      const allCorrect = statements.every((s, i) => tfAnswers[i] === s.answer);

      if (allCorrect) {
        triggerSuccess("مَا شَاءَ اللهُ! أَجَبْتَ عَنْ جَمِيعِ العِبَارَاتِ إِجَابَةً صَحِيحَةً 👏");
      } else {
        triggerRetry("لديك بعض الإجابات الخاطئة، راجع الملاحظات وحاول مجدداً!");
      }
    };

    const handleResetTF = () => {
      sound.playClick();
      setTfAnswers({});
      setTfChecked(false);
      setFeedback(null);
    };

    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-emerald-200 bg-white p-5 sm:p-7 shadow-xs">
          <h3 className="text-lg sm:text-xl font-black text-[#0b4f3f]">{prompt}</h3>
          <p className="mt-1 text-xs font-bold text-slate-500">
            اقرأ العبارة بتأنٍ، ثم اضغط على زر (صح) أو (خطأ).
          </p>

          <div className="mt-5 space-y-4">
            {statements.map((stmt, idx) => {
              const userVal = tfAnswers[idx];
              const isCorrect = tfChecked && userVal === stmt.answer;
              const isWrong = tfChecked && userVal !== undefined && userVal !== stmt.answer;

              return (
                <div
                  key={idx}
                  className={`rounded-2xl border-2 p-4 transition ${
                    isCorrect
                      ? "border-emerald-400 bg-emerald-50/60"
                      : isWrong
                      ? "border-rose-300 bg-rose-50/60"
                      : "border-slate-200 bg-[#fdfbf7]"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1">
                      <span className="grid h-7 w-7 place-items-center rounded-lg bg-emerald-100 text-xs font-black text-[#0b4f3f] shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <p className="text-base sm:text-lg font-black text-slate-800 leading-relaxed">
                        {stmt.text}
                      </p>
                    </div>

                    {/* True / False Buttons */}
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleAnswerTF(idx, true)}
                        className={`rounded-xl border-2 px-4 py-2 text-sm sm:text-base font-black transition cursor-pointer ${
                          userVal === true
                            ? "border-emerald-600 bg-emerald-600 text-white shadow-xs"
                            : "border-emerald-200 bg-white text-emerald-800 hover:bg-emerald-50"
                        }`}
                      >
                        ✅ صَحّ
                      </button>

                      <button
                        type="button"
                        onClick={() => handleAnswerTF(idx, false)}
                        className={`rounded-xl border-2 px-4 py-2 text-sm sm:text-base font-black transition cursor-pointer ${
                          userVal === false
                            ? "border-rose-600 bg-rose-600 text-white shadow-xs"
                            : "border-rose-200 bg-white text-rose-800 hover:bg-rose-50"
                        }`}
                      >
                        ❌ خَطَأ
                      </button>
                    </div>
                  </div>

                  {/* Feedback explanation if checked */}
                  {tfChecked && (
                    <div
                      className={`mt-3 rounded-xl p-3 text-xs sm:text-sm font-bold ${
                        isCorrect
                          ? "bg-emerald-100/70 text-emerald-950"
                          : "bg-rose-100/70 text-rose-950"
                      }`}
                    >
                      {isCorrect ? "✅ " : "❌ "}
                      {stmt.explain}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Action buttons */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={handleResetTF}
              className="btn-ghost text-sm py-2 px-4 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>إعادة المحاولة</span>
            </button>

            <button
              type="button"
              onClick={handleCheckTF}
              className="btn-primary text-base px-6 py-2.5 shadow-md cursor-pointer"
            >
              <span>تحقق من الإجابات</span>
              <CheckCircle2 className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Station Title Header Card */}
      <div className="card bg-gradient-to-r from-white via-[#fcfdfa] to-[#f4faf7] p-5 sm:p-6 border-2 border-emerald-100 shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-[#0f766e] to-[#0b4f3f] text-2xl text-white shadow-md">
              {station.icon}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-emerald-100 px-2 py-0.5 text-xs font-black text-emerald-900">
                  المحطة {station.id}
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-[#0b4f3f]">
                  {station.title}
                </h2>
              </div>
              <p className="text-xs sm:text-sm font-bold text-slate-500 mt-0.5">
                {station.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Audio Listen Button */}
            <button
              type="button"
              onClick={() => handleTTS(undefined, `station-${station.id}`)}
              title={activeAudioKey === `station-${station.id}` ? "إيقاف الصوت" : "استمع للشرح والقراءة"}
              className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
                activeAudioKey === `station-${station.id}`
                  ? "border-rose-300 bg-rose-50 text-rose-700 animate-pulse"
                  : "border-emerald-300 bg-white text-[#0f766e] hover:bg-[#e6f6f3]"
              }`}
            >
              <Volume2 className="h-4 w-4" />
              <span>{activeAudioKey === `station-${station.id}` ? "إيقاف الصوت" : "🔊 استمع"}</span>
            </button>

            {/* Station Points Badge */}
            <div className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs sm:text-sm font-black text-amber-900">
              ⭐ {earnedPoints !== undefined ? `${earnedPoints} / ` : ""}
              {station.maxPoints} نقاط
            </div>
          </div>
        </div>
      </div>

      {/* Main Interactive Content */}
      <div className="animate-pop">
        {station.type === "mcq" && renderMCQ()}
        {station.type === "learn" && renderLearn()}
        {station.type === "order" && renderOrder()}
        {station.type === "fill" && renderFill()}
        {station.type === "truefalse" && renderTrueFalse()}
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`animate-pop rounded-2xl border-2 p-4 text-center text-base sm:text-lg font-black shadow-md ${
            feedback.isSuccess
              ? "border-emerald-400 bg-emerald-50 text-emerald-900"
              : "border-rose-400 bg-rose-50 text-rose-900"
          }`}
        >
          <div className="flex items-center justify-center gap-2">
            {feedback.isSuccess && <Sparkles className="h-5 w-5 text-amber-500 animate-spin" />}
            <span>{feedback.text}</span>
            {feedback.isSuccess && <Sparkles className="h-5 w-5 text-amber-500 animate-spin" />}
          </div>
        </div>
      )}

      {/* Bottom Navigation Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-emerald-100 pt-5">
        {onPrevStation && stationIndex > 0 ? (
          <button
            type="button"
            onClick={() => {
              sound.stopAll();
              setActiveAudioKey(null);
              sound.playClick();
              onPrevStation();
            }}
            className="btn-ghost text-sm sm:text-base cursor-pointer"
          >
            <ArrowRight className="h-4 w-4" />
            <span>المحطة السابقة</span>
          </button>
        ) : (
          <div />
        )}

        {stationSolved && (
          <button
            type="button"
            onClick={() => {
              sound.stopAll();
              setActiveAudioKey(null);
              sound.playClick();
              onNextStation();
            }}
            className="btn-primary text-base sm:text-lg px-7 py-3 shadow-lg cursor-pointer"
          >
            <span>
              {stationIndex === totalStations - 1
                ? "🏆 إنهاء الرحلة وإصدار الشهادة"
                : "المحطة التالية ⬅"}
            </span>
            <ArrowLeft className="h-5 w-5" />
          </button>
        )}
      </div>
    </div>
  );
};
