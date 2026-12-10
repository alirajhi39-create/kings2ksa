import React, { useState } from "react";
import { Lock, X, KeyRound } from "lucide-react";
import { sound } from "../../utils/soundService";

interface TeacherLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  correctPin: string;
}

export const TeacherLoginModal: React.FC<TeacherLoginModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  correctPin,
}) => {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.trim() === correctPin.trim()) {
      sound.playCorrect();
      setError("");
      setPin("");
      onSuccess();
    } else {
      sound.playWrong();
      setError("كلمة المرور غير صحيحة، يرجى المحاولة مرة أخرى.");
    }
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
          <div className="mx-auto mb-3 grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-[#0f766e] to-[#0b4f3f] text-3xl shadow-md text-white">
            <Lock className="h-8 w-8 text-white" />
          </div>
          <h3 className="text-2xl font-black text-[#0b4f3f]">لوحة دخول المعلم</h3>
          <p className="mt-1 text-xs sm:text-sm font-bold text-slate-500">
            الدرس 8 • متابعة الطلاب والخيارات والإعدادات
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="teacher-pin" className="block text-sm font-black text-slate-700 mb-1.5">
              🔑 كلمة المرور (رمز المعلم):
            </label>
            <div className="relative">
              <input
                id="teacher-pin"
                type="password"
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  if (error) setError("");
                }}
                placeholder="أدخل كلمة المرور..."
                autoFocus
                maxLength={25}
                className="w-full rounded-2xl border-2 border-emerald-200 bg-white px-4 py-3 pl-10 text-lg font-bold outline-none focus:border-[#0f766e] focus:ring-4 focus:ring-emerald-100"
              />
              <KeyRound className="absolute left-3 top-3.5 h-5 w-5 text-slate-400" />
            </div>

            {error && <p className="mt-2 text-xs font-black text-rose-600 bg-rose-50 p-2 rounded-xl">{error}</p>}
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              className="btn-primary flex-1 py-3 text-base justify-center cursor-pointer shadow-md"
            >
              دخول اللوحة ⬅
            </button>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onClose();
              }}
              className="btn-ghost py-3 text-sm cursor-pointer"
            >
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
