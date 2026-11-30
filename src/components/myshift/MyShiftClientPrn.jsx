import React, { useState } from "react";
import { Syringe } from "lucide-react";
import { Button } from "@/components/ui/button";
import MedReasonDialog from "./MedReasonDialog";
import { logPrnMedication } from "@/lib/myShiftMeds";

export default function MyShiftClientPrn({ shift, client, prns = [], medLogs = [], dateStr, staffId, staffName, onChanged }) {
  const [prompt, setPrompt] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const submit = async ({ reason, notes, eventTime }) => {
    setSaving(true);
    setError("");
    try {
      await logPrnMedication({ shift, client, med: prompt, reason, notes, eventTime, staffId, staffName });
      setPrompt(null);
      onChanged?.();
    } catch (err) {
      setError(err?.message || "Could not record this medication.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-2">
      {prns.map((med) => {
        const givenToday = medLogs.filter(
          (l) => l.client_id === shift.client_id && l.medication_id === med.id && l.date === dateStr
        ).length;
        return (
          <div key={med.id} className="flex items-start justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/50 p-2.5">
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 break-words text-xs font-bold leading-snug">
                <Syringe className="h-3 w-3 shrink-0 text-amber-800" />
                {med.medication_name}
              </p>
              <p className="text-[10px] text-muted-foreground">
                {[med.dosage, med.route].filter(Boolean).join(" · ")}
                {givenToday > 0 ? ` · ${givenToday} given today` : ""}
              </p>
              {med.prn_instructions && (
                <p className="mt-0.5 break-words text-[10px] leading-relaxed text-muted-foreground">
                  {med.prn_instructions}
                </p>
              )}
            </div>
            <Button
              size="sm"
              variant="outline"
              className="h-7 shrink-0 border-amber-300 px-2 text-[10px] font-bold text-amber-800 hover:bg-amber-100"
              onClick={() => {
                setError("");
                setPrompt(med);
              }}
            >
              Give PRN
            </Button>
          </div>
        );
      })}

      <MedReasonDialog
        open={!!prompt}
        title={prompt ? `Give PRN · ${prompt.medication_name}` : ""}
        description="Record why this PRN medication was given."
        reasonLabel="Reason given · Required"
        reasonPlaceholder="What prompted this PRN?"
        showTime
        saving={saving}
        error={error}
        onClose={() => {
          setPrompt(null);
          setError("");
        }}
        onSubmit={submit}
      />
    </div>
  );
}