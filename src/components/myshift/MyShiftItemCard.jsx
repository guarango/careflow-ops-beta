import React from "react";
import { CheckCircle2, Circle, Clock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { PROMPT_HIERARCHY, measurementKind } from "@/lib/goalData";
import { MISSED_REASONS, formatTime } from "@/lib/myShift";

const MIN_NOTES = 20;

export function defaultDraft(goal) {
  return {
    outcome: "done",
    trials_correct: "",
    trials_total: "",
    duration_minutes: "",
    frequency_count: "",
    rating: "",
    prompt_level: goal?.prompt_level_baseline || "",
    notes: "",
    missed_reason: "",
  };
}

function ChartingFields({ goal, draft, onChange, onSave, saving }) {
  const kind = measurementKind(goal);
  const notesLength = (draft.notes || "").trim().length;
  const canSave = notesLength >= MIN_NOTES && !saving;

  const pct = (() => {
    const total = Number(draft.trials_total);
    const correct = Number(draft.trials_correct);
    if (!total || Number.isNaN(total) || Number.isNaN(correct)) return null;
    return Math.round((correct / total) * 100);
  })();

  return (
    <div className="mt-3 min-w-0 space-y-2.5">
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onChange({ outcome: "done" })}
          className={cn(
            "rounded-lg border-2 py-1.5 text-xs font-bold transition-colors",
            draft.outcome === "done"
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-white text-foreground hover:border-primary/40"
          )}
        >
          Done
        </button>
        <button
          type="button"
          onClick={() => onChange({ outcome: "missed" })}
          className={cn(
            "rounded-lg border-2 py-1.5 text-xs font-bold transition-colors",
            draft.outcome === "missed"
              ? "border-amber-500 bg-amber-500 text-white"
              : "border-border bg-white text-foreground hover:border-amber-400"
          )}
        >
          Not charted
        </button>
      </div>

      {draft.outcome === "done" && (
        <>
          {kind === "trials" && (
            <div className="flex flex-wrap items-end gap-2">
              <div className="w-20">
                <Label className="text-[10px] text-muted-foreground">Correct</Label>
                <Input
                  type="number"
                  min={0}
                  value={draft.trials_correct}
                  onChange={(e) => onChange({ trials_correct: e.target.value })}
                  className="h-9 text-sm"
                />
              </div>
              <span className="pb-2.5 text-sm text-muted-foreground">/</span>
              <div className="w-20">
                <Label className="text-[10px] text-muted-foreground">Trials</Label>
                <Input
                  type="number"
                  min={1}
                  value={draft.trials_total}
                  onChange={(e) => onChange({ trials_total: e.target.value })}
                  className="h-9 text-sm"
                />
              </div>
              {pct !== null && <span className="pb-2.5 text-sm font-bold text-primary">= {pct}%</span>}
            </div>
          )}

          {kind === "duration" && (
            <div className="w-28">
              <Label className="text-[10px] text-muted-foreground">Minutes</Label>
              <Input
                type="number"
                min={0}
                value={draft.duration_minutes}
                onChange={(e) => onChange({ duration_minutes: e.target.value })}
                className="h-9 text-sm"
              />
            </div>
          )}

          {kind === "frequency" && (
            <div className="w-28">
              <Label className="text-[10px] text-muted-foreground">Occurrences</Label>
              <Input
                type="number"
                min={0}
                value={draft.frequency_count}
                onChange={(e) => onChange({ frequency_count: e.target.value })}
                className="h-9 text-sm"
              />
            </div>
          )}

          {kind === "rating" && (
            <div className="w-32">
              <Label className="text-[10px] text-muted-foreground">Rating (1–5)</Label>
              <Select value={draft.rating} onValueChange={(v) => onChange({ rating: v })}>
                <SelectTrigger className="h-9 text-sm"><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5].map((r) => <SelectItem key={r} value={String(r)}>{r}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          )}

          <div>
            <Label className="text-[10px] text-muted-foreground">Prompt level used</Label>
            <Select value={draft.prompt_level} onValueChange={(v) => onChange({ prompt_level: v })}>
              <SelectTrigger className="h-9 text-sm"><SelectValue placeholder="Select prompt level" /></SelectTrigger>
              <SelectContent>
                {PROMPT_HIERARCHY.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-[10px] text-muted-foreground">What happened? Required</Label>
            <Textarea
              value={draft.notes}
              onChange={(e) => onChange({ notes: e.target.value })}
              rows={2}
              placeholder="What you saw this session…"
              className="min-h-16 resize-none text-sm"
            />
          </div>
        </>
      )}

      {draft.outcome === "missed" && (
        <>
          <div>
            <Label className="text-[10px] text-muted-foreground">Why wasn't it charted? Required</Label>
            <Select value={draft.missed_reason} onValueChange={(v) => onChange({ missed_reason: v })}>
              <SelectTrigger className="h-9 text-sm"><SelectValue placeholder="Choose a reason" /></SelectTrigger>
              <SelectContent>
                {MISSED_REASONS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-[10px] text-muted-foreground">Comment (optional)</Label>
            <Textarea
              value={draft.notes}
              onChange={(e) => onChange({ notes: e.target.value })}
              rows={2}
              className="min-h-14 resize-none text-sm"
            />
          </div>
        </>
      )}

      <div className="flex items-center justify-between gap-3">
        <span className={cn("text-[10px]", notesLength >= MIN_NOTES || draft.outcome === "missed" ? "text-muted-foreground" : "text-amber-700")}>
          {draft.outcome === "done" ? `Minimum ${MIN_NOTES} characters · ${notesLength}` : ""}
        </span>
        <Button
          size="sm"
          onClick={onSave}
          disabled={draft.outcome === "done" ? !canSave : saving}
          className="h-8 px-4 text-xs"
        >
          {saving ? "Saving…" : "Save item"}
        </Button>
      </div>
    </div>
  );
}

export default function MyShiftItemCard({ goal, itemState, draft, onChange, onSave, saving, error }) {
  const { state, entry } = itemState;
  const done = state === "done";
  const missed = state === "missed";
  const instructions = goal.data_collection_instructions || goal.preferred_strategies || "";

  return (
    <div
      className={cn(
        "min-w-0 overflow-hidden rounded-2xl border bg-card p-4 transition-colors",
        done ? "border-emerald-200" : missed ? "border-amber-200" : "border-border"
      )}
    >
      <div className="flex items-start gap-3">
        <div className="pt-0.5">
          {done ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          ) : missed ? (
            <Clock className="h-5 w-5 text-amber-600" />
          ) : (
            <Circle className="h-5 w-5 text-muted-foreground/40" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[11px] text-muted-foreground">
            {goal.scheduled_time ? formatTime(goal.scheduled_time) : "Anytime"} · Goal · {goal.domain}
          </p>
          <p className="mt-0.5 break-words text-sm font-bold leading-snug">{goal.goal_title}</p>

          {instructions && (
            <div className="mt-2 break-words rounded-lg bg-muted/60 px-3 py-2 text-[11px] leading-relaxed text-muted-foreground">
              <span className="font-semibold text-foreground">How to support: </span>
              {instructions}
            </div>
          )}

          {done && (
            <>
              <p className="mt-2 text-[11px] font-semibold text-emerald-700">
                Done · {entry.score || "recorded"}
                {entry.prompt_level ? ` · ${entry.prompt_level}` : ""}
              </p>
              {entry.notes && <p className="mt-0.5 break-words text-[11px] text-muted-foreground">"{entry.notes}"</p>}
            </>
          )}

          {missed && (
            <>
              <p className="mt-2 text-[11px] font-semibold text-amber-800">
                Not charted · {entry.missed_reason}
              </p>
              {entry.missed_comment && <p className="mt-0.5 break-words text-[11px] text-muted-foreground">{entry.missed_comment}</p>}
            </>
          )}

          {!done && !missed && (
            <ChartingFields goal={goal} draft={draft} onChange={onChange} onSave={onSave} saving={saving} />
          )}

          {error && <p className="mt-2 text-[11px] font-medium text-red-600">{error}</p>}
        </div>
      </div>
    </div>
  );
}