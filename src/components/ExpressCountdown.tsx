"use client";

import React, { useEffect, useState } from "react";
import { Clock } from "lucide-react";

function computeRemaining(): { label: string; time: string } {
  const now = new Date();
  const cutoff = new Date(now);
  cutoff.setHours(21, 0, 0, 0); // 9:00 PM Same-Day/Midnight final cutoff

  let label = "Order for Tonight";
  if (now >= cutoff) {
    cutoff.setDate(cutoff.getDate() + 1);
    cutoff.setHours(7, 0, 0, 0); // Tomorrow 7:00 AM earliest morning dispatch
    label = "Next Morning Dispatch";
  }

  const diffMs = Math.max(0, cutoff.getTime() - now.getTime());
  const totalSec = Math.floor(diffMs / 1000);
  const h = String(Math.floor(totalSec / 3600)).padStart(2, "0");
  const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, "0");
  const s = String(totalSec % 60).padStart(2, "0");
  return { label, time: `${h}h ${m}m ${s}s` };
}

export function ExpressCountdown() {
  const [remaining, setRemaining] = useState<{ label: string; time: string } | null>(
    null
  );

  useEffect(() => {
    setRemaining(computeRemaining());
    const id = setInterval(() => {
      setRemaining(computeRemaining());
    }, 1000);
    return () => clearInterval(id);
  }, []);

  if (!remaining) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C86446]">
        <Clock className="w-3.5 h-3.5" />
        Same-Day Dispatch Open
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1C2320] tabular-nums">
      <Clock className="w-3.5 h-3.5 text-[#C86446]" />
      <span>{remaining.label}:</span>
      <span className="px-2 py-0.5 rounded-full bg-[#F5E4DC] text-[#C86446] font-bold">
        {remaining.time}
      </span>
    </span>
  );
}
