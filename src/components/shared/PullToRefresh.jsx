import React, { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, ArrowDown } from "lucide-react";
import { cn } from "@/lib/utils";

const THRESHOLD = 64;
const MAX_PULL = 96;
const RESISTANCE = 0.45;

export default function PullToRefresh({ children }) {
  const queryClient = useQueryClient();
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const startY = useRef(null);
  const active = useRef(false);
  const pullRef = useRef(0);
  const refreshingRef = useRef(false);

  useEffect(() => {
    refreshingRef.current = refreshing;
  }, [refreshing]);

  const applyPull = (value) => {
    pullRef.current = value;
    setPull(value);
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!window.matchMedia("(max-width: 767px)").matches) return;

    const onStart = (e) => {
      if (refreshingRef.current || window.scrollY > 0 || e.touches.length !== 1) return;
      startY.current = e.touches[0].clientY;
      active.current = true;
    };

    const onMove = (e) => {
      if (!active.current || startY.current == null) return;
      const delta = e.touches[0].clientY - startY.current;
      if (delta <= 0 || window.scrollY > 0) {
        if (pullRef.current !== 0) applyPull(0);
        return;
      }
      if (e.cancelable) e.preventDefault();
      applyPull(Math.min(delta * RESISTANCE, MAX_PULL));
    };

    const onEnd = async () => {
      if (!active.current) return;
      active.current = false;
      startY.current = null;

      if (pullRef.current < THRESHOLD) {
        applyPull(0);
        return;
      }

      applyPull(THRESHOLD);
      setRefreshing(true);
      try {
        await Promise.all([
          queryClient.invalidateQueries(),
          new Promise((resolve) => setTimeout(resolve, 500)),
        ]);
      } finally {
        setRefreshing(false);
        applyPull(0);
      }
    };

    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: false });
    window.addEventListener("touchend", onEnd);
    window.addEventListener("touchcancel", onEnd);

    return () => {
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onEnd);
      window.removeEventListener("touchcancel", onEnd);
    };
  }, [queryClient]);

  const ready = pull >= THRESHOLD || refreshing;

  return (
    <>
      <div
        className={cn(
          "pointer-events-none fixed left-1/2 z-50 flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full border border-border bg-card text-primary shadow-lg transition-opacity duration-150",
          pull > 0 ? "opacity-100" : "opacity-0"
        )}
        style={{ top: `calc(3.5rem + ${Math.min(pull, THRESHOLD)}px)` }}
      >
        {refreshing ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <ArrowDown
            className="h-4 w-4 transition-transform duration-150"
            style={{ transform: `rotate(${ready ? 180 : 0}deg)`, opacity: 0.4 + pull / MAX_PULL }}
          />
        )}
      </div>
      <div
        style={{
          transform: pull ? `translateY(${pull}px)` : undefined,
          transition: pull === 0 || refreshing ? "transform 220ms ease-out" : "none",
        }}
      >
        {children}
      </div>
    </>
  );
}