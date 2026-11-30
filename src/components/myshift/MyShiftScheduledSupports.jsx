import React, { useMemo } from "react";
import { ListChecks } from "lucide-react";
import MyShiftEventGroup from "./MyShiftEventGroup";
import MyShiftClientLine from "./MyShiftClientLine";
import MyShiftClientSupports from "./MyShiftClientSupports";
import { supportEvents } from "@/lib/myShiftSchedule";
import { shiftItemState } from "@/lib/myShift";

function groupLabel(goals) {
  const titles = [...new Set(goals.map((goal) => goal.goal_title))];
  if (titles.length === 0) return "Supports";
  if (titles.length <= 2) return titles.join(" · ");
  return `${titles.length} supports`;
}

const clientCount = (n) => `${n} client${n === 1 ? "" : "s"}`;

export default function MyShiftScheduledSupports({
  shifts = [],
  clients = [],
  goals = [],
  notes = [],
  dateStr,
  staffName,
  onChanged,
}) {
  const groups = useMemo(
    () => supportEvents({ shifts, clients, goals, notes, dateStr }),
    [shifts, clients, goals, notes, dateStr]
  );

  const scored = groups.map((group) => {
    const all = group.entries.flatMap((entry) =>
      entry.goals.map((goal) => ({ goal, entry }))
    );
    const charted = all.filter(
      ({ goal, entry }) =>
        shiftItemState(goal, { dateStr, shiftId: entry.shift.id, noteId: entry.note?.id }).state !== "todo"
    ).length;
    return { ...group, goals: all.map((item) => item.goal), total: all.length, charted };
  });

  const total = scored.reduce((sum, group) => sum + group.total, 0);
  const chartedTotal = scored.reduce((sum, group) => sum + group.charted, 0);

  return (
    <section className="space-y-2">
      <div className="flex items-end justify-between gap-2">
        <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
          <ListChecks className="h-3.5 w-3.5" /> Scheduled supports
        </p>
        {total > 0 && (
          <p className="text-[11px] text-muted-foreground">
            {chartedTotal} of {total} charted
          </p>
        )}
      </div>

      {scored.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border bg-card py-6 text-center text-xs text-muted-foreground">
          No scheduled supports today
        </p>
      ) : (
        <div className="space-y-2">
          {scored.map((group) => (
            <MyShiftEventGroup
              key={group.time || "anytime"}
              time={group.time}
              label={groupLabel(group.goals)}
              meta={`${clientCount(group.entries.length)} · ${group.charted} of ${group.total} charted`}
              complete={group.charted === group.total}
            >
              {group.entries.map((entry) => (
                <div key={entry.shift.id} className="space-y-2 rounded-xl border border-border bg-card p-2.5">
                  <MyShiftClientLine client={entry.client} shift={entry.shift} />
                  <MyShiftClientSupports
                    shift={entry.shift}
                    client={entry.client}
                    goals={entry.goals}
                    note={entry.note}
                    dateStr={dateStr}
                    staffName={staffName}
                    onChanged={onChanged}
                  />
                </div>
              ))}
            </MyShiftEventGroup>
          ))}
        </div>
      )}
    </section>
  );
}