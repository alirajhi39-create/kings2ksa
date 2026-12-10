import React from "react";

interface TeacherSignatureBlockProps {
  teacherName?: string;
  signatureImage?: string | null;
  className?: string;
}

export const TeacherSignatureBlock: React.FC<TeacherSignatureBlockProps> = ({
  teacherName = "علي راجحي",
  signatureImage,
  className = "",
}) => {
  return (
    <div className={`flex flex-col items-center text-center ${className}`}>
      {/* 1. Header label */}
      <span className="text-xs sm:text-sm font-bold text-slate-500 block">
        معلم المادة
      </span>

      {/* 2. Name AT THE TOP (الاسم في الأعلى) */}
      <p className="mt-1 text-sm sm:text-base font-black text-[#0b4f3f] tracking-wide">
        أ. {teacherName}
      </p>

      {/* 3. Divider Line */}
      <div className="my-1.5 w-32 sm:w-40 border-t-2 border-[#d4a017]/60" />

      {/* 4. Signature AT THE BOTTOM (التوقيع في الأسفل) */}
      <div className="flex flex-col items-center justify-center min-h-[44px]">
        {signatureImage ? (
          <img
            src={signatureImage}
            alt={`توقيع ${teacherName}`}
            className="h-10 sm:h-12 max-w-[130px] object-contain drop-shadow-xs"
          />
        ) : (
          /* Hand-drawn elegant vector signature matching reference */
          <svg
            viewBox="0 0 160 55"
            className="h-9 sm:h-11 w-28 sm:w-36 text-slate-900 drop-shadow-xs select-none"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M25 38 C40 38, 70 34, 110 22 C135 15, 145 18, 142 26 C138 34, 120 40, 105 45 C90 49, 45 48, 20 46 C15 46, 12 38, 30 35 C60 30, 95 24, 115 26" />
            <path d="M102 32 L112 45 M116 28 L108 46" />
          </svg>
        )}
        <span className="text-[11px] font-black text-[#0f766e] mt-0.5">
          التوقيع
        </span>
      </div>
    </div>
  );
};
