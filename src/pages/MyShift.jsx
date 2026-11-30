import React from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarDays } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useRole } from "@/hooks/useRole";
import { useAssignedClients } from "@/hooks/useAssignedClients";
import { zonedDateISO, zonedDateLabel } from "@/lib/timezone";
import { formatTime } from "@/lib/myShift";
import MyShiftScheduledMeds from "@/components/myshift/MyShiftScheduledMeds";
import MyShiftScheduledSupports from "@/components/myshift/MyShiftScheduledSupports";
import MyShiftSignOff from "@/components/myshift/MyShiftSignOff";

export default function MyShift() {
  const { effectiveUser } = useRole();
  const { staffMemberId } = useAssignedClients();
  const queryClient = useQueryClient();
  const viewer = effectiveUser;
  // The working date is the agency's local date, never the browser's UTC date.
  const dateStr = zonedDateISO();
  const staffName = viewer?.full_name || viewer?.email || "Staff";

  const { data: shifts = [], isLoading } = useQuery({
    queryKey: ["my-shift", dateStr, staffMemberId, viewer?.id],
    queryFn: () => base44.entities.ShiftSchedule.filter({ date: dateStr }),
    enabled: !!viewer?.id,
  });

  const { data: clients = [] } = useQuery({
    queryKey: ["clients"],
    queryFn: () => base44.entities.Client.list(),
  });

  const { data: goals = [] } = useQuery({
    queryKey: ["goals"],
    queryFn: () => base44.entities.ClientGoal.list(),
  });

  const { data: notes = [] } = useQuery({
    queryKey: ["my-shift-notes", dateStr],
    queryFn: () => base44.entities.SessionNote.filter({ date: dateStr }),
  });

  const { data: medications = [] } = useQuery({
    queryKey: ["medications"],
    queryFn: () => base44.entities.Medication.list(),
  });

  const { data: medLogs = [] } = useQuery({
    queryKey: ["med-logs-today", dateStr],
    queryFn: () => base44.entities.MedicationLog.filter({ date: dateStr }),
  });

  const myShifts = shifts
    .filter((s) => s.staff_id && (s.staff_id === staffMemberId || s.staff_id === viewer?.id))
    .sort((a, b) => (a.start_time || "").localeCompare(b.start_time || ""));

  const clientCount = new Set(myShifts.map((s) => s.client_id)).size;
  const startTimes = myShifts.map((s) => s.start_time).filter(Boolean).sort();
  const endTimes = myShifts.map((s) => s.end_time).filter(Boolean).sort();
  const rangeLabel =
    startTimes.length && endTimes.length
      ? `${formatTime(startTimes[0])} – ${formatTime(endTimes[endTimes.length - 1])}`
      : "";

  const onChanged = () => {
    queryClient.invalidateQueries({ queryKey: ["goals"] });
    queryClient.invalidateQueries({ queryKey: ["my-shift"] });
    queryClient.invalidateQueries({ queryKey: ["my-shift-notes"] });
    queryClient.invalidateQueries({ queryKey: ["med-logs-today"] });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-muted border-t-primary" />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4">
      <div>
        <h1 className="text-lg font-bold tracking-tight">My Shift</h1>
        <p className="text-xs text-muted-foreground">{zonedDateLabel()}</p>
        {myShifts.length > 0 && (
          <p className="mt-1 text-[11px] font-medium text-muted-foreground">
            {clientCount} client{clientCount === 1 ? "" : "s"}
            {rangeLabel ? ` · ${rangeLabel}` : ""}
          </p>
        )}
      </div>

      {myShifts.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-border bg-card py-16 text-center">
          <CalendarDays className="h-8 w-8 text-muted-foreground/40" />
          <p className="text-sm font-medium">No shifts scheduled today</p>
          <p className="max-w-xs text-xs text-muted-foreground">
            Your scheduled goals and supports will appear here on the days you work.
          </p>
        </div>
      ) : (
        <>
          <MyShiftScheduledMeds
            shifts={myShifts}
            clients={clients}
            medications={medications}
            medLogs={medLogs}
            notes={notes}
            dateStr={dateStr}
            staffId={staffMemberId || viewer?.id}
            staffName={staffName}
            onChanged={onChanged}
          />

          <MyShiftScheduledSupports
            shifts={myShifts}
            clients={clients}
            goals={goals}
            notes={notes}
            dateStr={dateStr}
            staffName={staffName}
            onChanged={onChanged}
          />

          <MyShiftSignOff
            shifts={myShifts}
            clients={clients}
            goals={goals}
            notes={notes}
            medications={medications}
            medLogs={medLogs}
            staffName={staffName}
            dateStr={dateStr}
            onChanged={onChanged}
          />
        </>
      )}
    </div>
  );
}