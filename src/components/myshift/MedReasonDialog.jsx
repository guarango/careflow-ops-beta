import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  saving,
  error,
  onClose,
  onSubmit,
}) {
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    if (open) {
      setReason("");
      setNotes("");
      setLocalError("");
    }
  }, [open]);

  const submit = () => {
    if (!reason.trim()) {
      setLocalError("Add a short reason.");
      return;
    }
    onSubmit({ reason: reason.trim(), notes: notes.trim() });
  };

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-base">{title}</DialogTitle>
          <DialogDescription className="text-xs">{description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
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