import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { zonedTimeHHMM } from "@/lib/timezone";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function MedReasonDialog({
  open,
  title,
  description,
  reasonLabel = "Reason · Required",
  reasonPlaceholder = "Why?",
  showTime = false,
  saving,
  error,
  onClose,
  onSubmit,
}) {
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");
  const [eventTime, setEventTime] = useState("");
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    if (open) {
      setReason("");
      setNotes("");
      // Pre-fill the actual time with the current time so it can be corrected.
      setEventTime(zonedTimeHHMM());
      setLocalError("");
    }
  }, [open]);

  const submit = () => {
    if (!reason.trim()) {
      setLocalError("Add a short reason.");
      return;
    }
    onSubmit({ reason: reason.trim(), notes: notes.trim(), eventTime });
  };

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-base">{title}</DialogTitle>
          <DialogDescription className="text-xs">{description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          {showTime && (
            <div>
              <Label className="text-[11px] text-muted-foreground">Time given (actual)</Label>
              <Input
                type="time"
                value={eventTime}
                onChange={(e) => setEventTime(e.target.value)}
                className="h-8 text-sm"
              />
              <p className="mt-0.5 text-[10px] text-muted-foreground">
                Fills with the current time — edit it if it was given earlier or later.
              </p>
            </div>
          )}
          <div>
            <Label className="text-[11px] text-muted-foreground">{reasonLabel}</Label>
            <Textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={2}
              className="min-h-16 resize-none text-sm"
              placeholder={reasonPlaceholder}
            />
          </div>
          <div>
            <Label className="text-[11px] text-muted-foreground">Note (optional)</Label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              className="min-h-14 resize-none text-sm"
            />
          </div>
          {(localError || error) && <p className="text-[11px] font-medium text-red-600">{localError || error}</p>}
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="ghost" size="sm" onClick={onClose}>Cancel</Button>
          <Button size="sm" onClick={submit} disabled={saving}>
            {saving ? "Saving…" : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}