import React from "react";
import { avatarColor, shiftRange } from "@/lib/myShift";
import { cn } from "@/lib/utils";

export default function MyShiftHeader({ shift, client, total, charted }) {
  const initials = `${client?.first_name?.[0] || ""}${client?.last_name?.[0] || ""}`.toUpperCase();
  const pct = total ? Math.round((charted / total) * 100) : 0;
  const meta = [shift.house_name, shift.service_code, shiftRange(shift)].filter(Boolean).join(" · ");

  return (
    <div className="rounded-t-2xl bg-slate-900 px-4 py-4 text-white sm:px-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-bold tracking-tight">My Shift</p>
        <p className="text-right text-[11px] leading-snug text-slate-400">{meta}</p>
      </div>

      <div className="mt-3 flex items-center gap-3">
        {client?.photo_url ? (
          <img src={client.photo_url} alt={initials} className="h-11 w-11 rounded-full object-cover" />
        ) : (
          <div className={cn("flex h-11 w-11 items-center justify-center rounded-full text-base font-bold", avatarColor(client?.id))}>
            {initials}
          </div>
        )}
        <div className="min-w-0">
          <p className="truncate text-base font-bold leading-tight">
            {client ? `${client.first_name} ${client.last_name}` : shift.client_name}
          </p>
          <p className="text-[11px] text-slate-400">
            Today's goals &amp; supports · {total} item{total === 1 ? "" : "s"}
          </p>
        </div>
      </div>

      <div className="mt-3">
        <div className="flex items-center justify-between text-[11px] text-slate-300">
          <span>{charted} of {total} charted</span>
          <span className="text-slate-400">Signature at end of shift</span>
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/15">
          <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>
    </div>
  );
}