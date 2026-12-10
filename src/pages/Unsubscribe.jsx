import React, { useCallback, useEffect, useState } from "react";
import { CheckCircle2, AlertTriangle, Loader2, MailX } from "lucide-react";
import { Button } from "@/components/ui/button";

const LOGO = "https://media.base44.com/images/public/69bc142eb9f3db8371a26be3/70a2ee961_logo.png";

function isEditorPreview() {
  return window.self !== window.top || /^preview(-sandbox)?--/.test(window.location.hostname);
}

function Shell({ children }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <img src={LOGO} alt="CareFlow Ops" className="h-12 w-auto" />
          <p className="text-sm font-semibold text-muted-foreground">CareFlow Ops</p>
        </div>
        <div className="rounded-xl border bg-card p-8 text-center shadow-sm">{children}</div>
        <p className="mt-4 text-center text-xs text-muted-foreground">
          This page only changes your email preferences.
        </p>
      </div>
    </div>
  );
}

function StatusBlock({ icon, tone, title, children }) {
  const toneClass =
    tone === "success" ? "bg-emerald-50 text-emerald-600" : tone === "warn" ? "bg-amber-50 text-amber-600" : "bg-muted text-muted-foreground";
  return (
    <>
      <div className={`mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full ${toneClass}`}>{icon}</div>
      <h1 className="text-lg font-bold text-foreground">{title}</h1>
      <div className="mt-2 space-y-2 text-sm text-muted-foreground">{children}</div>
    </>
  );
}

const SUCCESS_COPY = (
  <>
    <p>You won&apos;t receive marketing emails from CareFlow Ops anymore.</p>
    <p>Transactional emails, like receipts and password resets, will still arrive.</p>
  </>
);

export default function Unsubscribe() {
  const [state, setState] = useState("sending");

  const run = useCallback(async () => {
    const token = new URLSearchParams(window.location.hash.slice(1)).get("token");

    if (!token) {
      setState(isEditorPreview() ? "preview" : "invalid");
      return;
    }

    setState("sending");
    const res = await fetch("/api/app-emails/unsubscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    });
    if (res.ok) setState("success");
    else if (res.status === 400) setState("invalid");
    else setState("error");
  }, []);

  useEffect(() => {
    run();
  }, [run]);

  return (
    <Shell>
      {state === "sending" && (
        <StatusBlock icon={<Loader2 className="h-6 w-6 animate-spin" />} title="Updating your preferences">
          <p>One moment while we update your email settings.</p>
        </StatusBlock>
      )}

      {(state === "success" || state === "preview") && (
        <StatusBlock icon={<CheckCircle2 className="h-6 w-6" />} tone="success" title="You're unsubscribed">
          {SUCCESS_COPY}
          {state === "preview" && (
            <p className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
              Preview
            </p>
          )}
        </StatusBlock>
      )}

      {state === "invalid" && (
        <StatusBlock icon={<MailX className="h-6 w-6" />} tone="warn" title="This unsubscribe link isn't valid">
          <p>The link may have expired or been copied incompletely. Please open the link directly from the email.</p>
        </StatusBlock>
      )}

      {state === "error" && (
        <StatusBlock icon={<AlertTriangle className="h-6 w-6" />} tone="warn" title="We couldn't update your preferences">
          <p>Something went wrong on our side. Please try again.</p>
          <Button onClick={run} className="mt-2">
            Try again
          </Button>
        </StatusBlock>
      )}
    </Shell>
  );
}