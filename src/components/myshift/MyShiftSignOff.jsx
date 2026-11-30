import React from "react";
import { PenLine } from "lucide-react";
import MyShiftSection from "./MyShiftSection";
import MyShiftSignOffRow from "./MyShiftSignOffRow";
import { noteForShift } from "@/lib/myShiftSchedule";

export default function MyShiftSignOff({
  shifts = [],
  clients = [],
  goals = [],
  notes = [],
  medications = [],
  medLogs = [],
  staffName,
  dateStr,
  onChanged,
}) {
  return (
    <MyShiftSection icon={PenLine} title="Shift sign-off">
      <div className="space-y-2">
        {shifts.map((shift) => (
          <MyShiftSignOffRow
            key={shift.id}
            shift={shift}
            client={clients.find((c) => c.id === shift.client_id) || null}
            goals={goals}
            note={noteForShift(notes, shift.id)}
            medications={medications}
            medLogs={medLogs}
            staffName={staffName}
            dateStr={dateStr}
            onChanged={onChanged}
          />
        ))}
      </div>
    </MyShiftSection>
  );
}