import React, { useEffect, useState } from "react";
import { neonDb, DatabaseStatus } from "../utils/neonDatabase";

interface DatabaseStatusBadgeProps {
  light?: boolean;
  onOpenConfig?: () => void;
}

export const DatabaseStatusBadge: React.FC<DatabaseStatusBadgeProps> = ({
  light = false,
  onOpenConfig,
}) => {
  const [status, setStatus] = useState<DatabaseStatus>(() => neonDb.getStatus());

  useEffect(() => {
    return neonDb.subscribe((s) => setStatus(s));
  }, []);

  const providerNames: Record<string, string> = {
    neon: "Neon (سحابية)",
    local: "PostgreSQL متصلة",
    postgres: "PostgreSQL",
    none: "غير مضبوطة",
  };

  const isConnected = status.connected;
  const label = providerNames[status.provider] || status.host || "Neon (سحابية)";

  const badgeClass = `inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-black transition cursor-pointer select-none ${
    light
      ? isConnected
        ? "bg-white/20 text-white hover:bg-white/30 border border-white/20"
        : "bg-rose-500/30 text-rose-100 hover:bg-rose-500/40 border border-rose-300/40"
      : isConnected
      ? "bg-emerald-50 text-emerald-900 hover:bg-emerald-100 border border-emerald-200"
      : "bg-rose-50 text-rose-800 hover:bg-rose-100 border border-rose-200"
  }`;

  return (
    <button
      type="button"
      onClick={onOpenConfig}
      className={badgeClass}
      title={onOpenConfig ? "اضغط لإعداد واختبار رابط قاعدة بيانات نيون" : undefined}
    >
      <span className="text-xs">{isConnected ? "🟢" : "🔴"}</span>
      <span>قاعدة البيانات: {label}</span>
      {!isConnected && status.error && (
        <span className="text-[10px] text-rose-300"> • {status.error.slice(0, 30)}</span>
      )}
    </button>
  );
};
