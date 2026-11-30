import React from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { CalendarDays } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useRole } from "@/hooks/useRole";
import { useAssignedClients } from "@/hooks/useAssignedClients";
import { todayISO } from "@/lib/dateUtils";
import MyShiftShiftSection from "@/components/myshift/MyShiftShiftSection";

export default function MyShift() {
  const { effectiveUser } = useRole();
  const { staffMemberId } = useAssignedClients();
  const queryClient = useQueryClient();
  const viewer = effectiveUser;
  const dateStr = todayISO();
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

  const noteForShift = (shiftId) => {
    const forShift = notes.filter((n) => n.shift_id === shiftId);
    return forShift.find((n) => n.status !== "Returned") || forShift[0] || null;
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
        <p className="text-xs text-muted-foreground">{format(new Date(), "EEEE, MMMM d, yyyy")}</p>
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
        myShifts.map((shift) => (
          <MyShiftShiftSection
            key={shift.id}
            shift={shift}
            client={clients.find((c) => c.id === shift.client_id) || null}
            goals={goals}
            note={noteForShift(shift.id)}
            medications={medications}
            medLogs={medLogs}
            staffId={staffMemberId || viewer?.id}
            staffName={staffName}
            dateStr={dateStr}
            onChanged={() => {
              queryClient.invalidateQueries({ queryKey: ["goals"] });
              queryClient.invalidateQueries({ queryKey: ["my-shift"] });
              queryClient.invalidateQueries({ queryKey: ["my-shift-notes"] });
              queryClient.invalidateQueries({ queryKey: ["med-logs-today"] });
            }}
          />
        ))
      )}
    </div>
  );
}