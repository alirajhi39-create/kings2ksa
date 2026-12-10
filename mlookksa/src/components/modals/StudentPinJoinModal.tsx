import React, { useState } from "react";
import { Trophy, X, Hash, User } from "lucide-react";
import { sound } from "../../utils/soundService";

interface StudentPinJoinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJoin: (data: { pin: string; studentName: string; classroom: string }) => void;
  activeSessionPin?: string;
  defaultName?: string;
  defaultClassroom?: string;
}

export const StudentPinJoinModal: React.FC<StudentPinJoinModalProps> = ({
  isOpen,
  onClose,
  onJoin,
  activeSessionPin = "",
  defaultName = "",
  defaultClassroom = "شعبة أ",
}) => {
  const [pin, setPin] = useState(activeSessionPin);
  const [studentName, setStudentName] = useState(defaultName);
  const [classroom, setClassroom] = useState(defaultClassroom);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin.trim()) {
      setError("يرجى إدخال رمز المسابقة المكون من 6 أرقام");
      return;
    }
    if (!studentName.trim() || studentName.trim().length < 2) {
      setError("يرجى كتابة اسم الطالب بشكل صحيح");
      return;
    }

    sound.playClick();
    onJoin({
      pin: pin.trim(),
      studentName: studentName.trim(),
      classroom,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-pop">
      <div className="relative w-full max-w-md rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border-2 border-emerald-200">
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onClose();
          }}
          className="absolute top-4 left-4 rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="text-center">
          <div className="mx-auto mb-3 grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-amber-400 to-[#d4a017] text-3xl shadow-md text-[#0b4f3f]">
            <Trophy className="h-8 w-8 text-[#0b4f3f]" />
          </div>
          <h3 className="text-2xl font-black text-[#0b4f3f]">دخول المسابقة بالرمز</h3>
          <p className="mt-1 text-xs sm:text-sm font-bold text-slate-500">
            أدخل رمز المسابقة المعروض على السبورة أو المرسل من المعلم
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {/* PIN Input */}
          <div>
            <label className="block text-sm font-black text-[#0b4f3f] mb-1.5">
              🔢 رمز المسابقة (PIN):
            </label>
            <div className="relative">
              <input
                type="text"
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  if (error) setError("");
                }}
                placeholder="مثال: 482910"
                maxLength={8}
                autoFocus
                className="w-full rounded-2xl border-2 border-emerald-200 bg-white px-4 py-3.5 pl-10 text-xl font-black text-center tracking-widest text-[#0b4f3f] outline-none focus:border-[#0f766e] focus:ring-4 focus:ring-emerald-100"
              />
              <Hash className="absolute left-3.5 top-4 h-5 w-5 text-slate-400" />
            </div>
          </div>

          {/* Student Name */}
          <div>
            <label className="block text-sm font-black text-[#0b4f3f] mb-1.5">
              ✏️ اسم الطالب:
            </label>
            <div className="relative">
              <input
                type="text"
                value={studentName}
                onChange={(e) => {
                  setStudentName(e.target.value);
                  if (error) setError("");
                }}
                placeholder="اكتب اسمك الثلاثي..."
                maxLength={50}
                className="w-full rounded-2xl border-2 border-emerald-200 bg-white px-4 py-3 pl-10 text-base font-bold outline-none focus:border-[#0f766e] focus:ring-4 focus:ring-emerald-100"
              />
              <User className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" />
            </div>
          </div>

          {/* Classroom Selection */}
          <div>
            <label className="block text-sm font-black text-[#0b4f3f] mb-1.5">
              🏫 الشعبة:
            </label>
            <div className="grid grid-cols-2 gap-2">
              {["شعبة أ", "شعبة ب"].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setClassroom(c);
                  }}
                  className={`rounded-xl border-2 py-2 text-sm font-black transition cursor-pointer ${
                    classroom === c
                      ? "border-[#0f766e] bg-[#0f766e] text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="text-xs font-black text-rose-600 bg-rose-50 p-2.5 rounded-xl border border-rose-200">
              {error}
            </p>
          )}

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              className="btn-gold flex-1 py-3.5 text-base justify-center shadow-md cursor-pointer"
            >
              <span>انضم للتحدي الآن 🚀</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onClose();
              }}
              className="btn-ghost py-3.5 text-sm cursor-pointer"
            >
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
