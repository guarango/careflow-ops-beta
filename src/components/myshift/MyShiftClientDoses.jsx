import React, { useState } from "react";
import MedDoseRow from "./MedDoseRow";
import MedReasonDialog from "./MedReasonDialog";
import { doseLogFor, isDoseOverdue, logMedicationDose } from "@/lib/myShiftMeds";

export default function MyShiftClientDoses({ shift, client, doses = [], medLogs = [], dateStr, staffId, staffName, onChanged }) {
  const [prompt, setPrompt] = useState(null);
  const [savingKey, setSavingKey] = useState(null);
  const [error, setError] = useState("");

  const write = async (dose, status, reason, notes, details = {}) => {
    setSavingKey(dose.key);
    setError("");
    try {
      await logMedicationDose({
        shift,
        client,
        med: dose.med,
        time: dose.time,
        status,
        reason,
        notes,
        qty: details.qty,
        eventTime: details.eventTime,
        staffId,
        staffName,
      });
      onChanged?.();
      return true;
    } catch (err) {
      setError(err?.message || "Could not record this medication.");
      return false;
    } finally {
      setSavingKey(null);
    }
  };

  const onAction = async (action, dose, details) => {
    if (action.needsReason) {
      setError("");
      setPrompt({ dose, status: action.status, details });
      return;
    }
    await write(dose, action.status, "", "", details);
  };

  return (
    <div className="space-y-2">
      {doses.map((dose) => {
        const log = doseLogFor({
          logs: medLogs,
          clientId: shift.client_id,
          medId: dose.med.id,
          time: dose.time,
          dateStr,
        });
        return (
          <MedDoseRow
            key={dose.key}
            dose={dose}
            log={log}
            overdue={!log && isDoseOverdue({ dateStr, time: dose.time })}
            saving={savingKey === dose.key}
            onAction={onAction}
          />
        );
      })}

      {error && !prompt && <p className="text-[11px] font-medium text-red-600">{error}</p>}

      <MedReasonDialog
        open={!!prompt}
        title={prompt ? `${prompt.status} · ${prompt.dose.med.medication_name}` : ""}
        description="Record a short reason for this outcome."
        saving={!!savingKey}
        error={error}
        onClose={() => {
          setPrompt(null);
          setError("");
        }}
        onSubmit={async ({ reason, notes }) => {
          const ok = await write(prompt.dose, prompt.status, reason, notes, prompt.details);
          if (ok) setPrompt(null);
        }}
      />
    </div>
  );
}