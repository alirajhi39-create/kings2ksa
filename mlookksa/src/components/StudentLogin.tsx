import React, { useState } from "react";
import { sound } from "../utils/soundService";
import { INITIAL_STUDENTS, StudentRecord } from "../data/hajjLessonData";
import { DatabaseStatusBadge } from "./DatabaseStatusBadge";

interface StudentLoginProps {
  onStartJourney: (studentName: string, classroom: string) => void;
  onBack: () => void;
  defaultName?: string;
  defaultClassroom?: string;
  lessonId?: "hajj" | "social-studies";
  studentsList?: StudentRecord[];
}

export const StudentLogin: React.FC<StudentLoginProps> = ({
  onStartJourney,
  onBack,
  defaultName = "",
  defaultClassroom = "شعبة أ",
  lessonId = "social-studies",
  studentsList,
}) => {
  const isSocial = lessonId === "social-studies";
  const [name, setName] = useState(defaultName);
  const [classroom, setClassroom] = useState(defaultClassroom);
  const [error, setError] = useState("");

  const classrooms = ["شعبة أ", "شعبة ب"];

  const currentPool = studentsList || INITIAL_STUDENTS;
  const enrolledRoster = currentPool
    .filter((s) => s.classroom === classroom)
    .map((s) => s.name);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim().replace(/\s+/g, " ");
    if (cleanName.length < 2) {
      setError("اكتب اسمك الكامل من فضلك (حرفان على الأقل)");
      return;
    }
    setError("");
    sound.playClick();
    onStartJourney(cleanName, classroom);
  };

  return (
    <section className="card mx-auto max-w-xl animate-pop p-6 sm:p-10 border-2 border-emerald-100 shadow-2xl">
      <div className="text-center">
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-3xl bg-gradient-to-br from-[#064e3b] to-[#042f2e] text-5xl shadow-lg text-white">
          {isSocial ? "🇸🇦" : "👦"}
        </div>
        <h2 className="mt-4 text-2xl sm:text-3xl font-black text-[#064e3b]">
          لوحة دخول الطالب — مَنْ بَطَلُنَا الْيَوْمَ؟
        </h2>
        <p className="mt-2 text-sm sm:text-base font-bold text-slate-500">
          {isSocial
            ? "اختر فصلك واكتب اسمك لتبدأ رحلة ملوك المملكة العربية السعودية (الصف السادس)"
            : "اختر فصلك واكتب اسمك (أو اختره من القائمة) لنبدأ الرحلة ونحفظ نتيجتك للمعلم"}
        </p>
        <div className="mt-3 flex justify-center">
          <DatabaseStatusBadge />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        {/* Classroom Chooser */}
        <div>
          <label className="mb-2 block font-black text-[#064e3b]">🏫 الشعبة / الفصل</label>
          <div className="grid grid-cols-2 gap-3">
            {classrooms.map((c, idx) => {
              const isSelected = classroom === c;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setClassroom(c);
                  }}
                  className={`cursor-pointer rounded-2xl border-2 px-4 py-3 text-lg font-black transition ${
                    isSelected
                      ? "border-[#064e3b] bg-[#064e3b] text-white shadow-md scale-[1.02]"
                      : "border-emerald-200 bg-white text-[#064e3b] hover:bg-[#e6f6f3]"
                  }`}
                >
                  {idx === 0 ? "🅰️" : "🅱️"} {c}
                </button>
              );
            })}
          </div>
        </div>

        {/* Name Input */}
        <div>
          <label htmlFor="student-name" className="mb-1.5 block font-black text-[#064e3b]">
            ✏️ اسم الطالب
          </label>
          <input
            id="student-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError("");
            }}
            placeholder="مثال: خالد بن فهد أو Ali Rajhi"
            autoComplete="name"
            maxLength={60}
            autoFocus
            className="w-full rounded-2xl border-2 border-emerald-200 bg-white px-4 py-3.5 text-lg font-bold outline-none transition focus:border-[#064e3b] focus:ring-4 focus:ring-emerald-100"
          />
          {error && <p className="mt-1.5 text-xs font-black text-rose-600">{error}</p>}
        </div>

        {/* Quick Suggestion Chips */}
        {enrolledRoster.length > 0 && (
          <div className="rounded-2xl border border-emerald-100 bg-[#e6f6f3]/50 p-4">
            <p className="mb-2 text-xs font-black text-[#064e3b]">
              ⚡ أو اضغط على اسمك من قائمة طلاب {classroom}:
            </p>
            <div className="flex max-h-36 flex-wrap gap-2 overflow-y-auto pr-1">
              {enrolledRoster.map((studentName) => (
                <button
                  key={studentName}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setName(studentName);
                    setError("");
                  }}
                  className={`rounded-xl border px-3 py-1.5 text-xs sm:text-sm font-extrabold transition cursor-pointer ${
                    name === studentName
                      ? "border-[#064e3b] bg-[#064e3b] text-white"
                      : "border-emerald-200 bg-white text-slate-700 hover:bg-emerald-50 hover:border-emerald-400"
                  }`}
                >
                  {studentName}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
          <button
            type="submit"
            className="btn-primary w-full py-4 text-lg justify-center shadow-lg cursor-pointer"
          >
            {isSocial ? "🇸🇦 هيّا نبدأ رحلة ملوك المملكة!" : "🕋 هيّا نبدأ الرحلة!"}
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onBack();
            }}
            className="btn-ghost w-full sm:w-auto py-3.5 text-base justify-center cursor-pointer"
          >
            ↩️ رجوع
          </button>
        </div>
      </form>
    </section>
  );
};
