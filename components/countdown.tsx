"use client";
import { useEffect, useRef, useState } from "react";
import { getCountdown } from "@/lib/countdown";
import { wedding } from "@/config/wedding";
import { useInvitationOpened } from "@/components/invitation-context";

export function Countdown() {
  const opened = useInvitationOpened();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState<ReturnType<typeof getCountdown> | null>(null);

  useEffect(() => {
    if (!opened) return;
    const el = wrapRef.current;
    const section = el?.closest<HTMLElement>(".save-date");
    let timer: ReturnType<typeof setInterval> | null = null;

    const tick = () => setCount(getCountdown(wedding.countdownTo, Date.now()));
    const start = () => {
      if (timer !== null) return;
      tick();
      timer = setInterval(tick, 1000);
    };
    const stop = () => {
      if (timer === null) return;
      clearInterval(timer);
      timer = null;
    };

    if (section && "contentVisibility" in document.documentElement.style) {
      const onState = (event: Event) => {
        if ((event as Event & { skipped?: boolean }).skipped) stop();
        else start();
      };
      section.addEventListener("contentvisibilityautostatechange", onState);
      start();
      return () => {
        section.removeEventListener("contentvisibilityautostatechange", onState);
        stop();
      };
    }

    if (el && "IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        entries => {
          if (entries[0]?.isIntersecting) start();
          else stop();
        },
        { rootMargin: "200px" }
      );
      observer.observe(el);
      return () => {
        observer.disconnect();
        stop();
      };
    }

    start();
    return stop;
  }, [opened]);

  return <div ref={wrapRef} className="countdown-wrap">{count?.complete ? <p className="wedding-day-message">{new Date().toLocaleDateString("en-CA", { timeZone: wedding.timezone }) === wedding.date ? "Today is our day!" : "Forever started here."}</p> : <div className="countdown" aria-label="Countdown to the wedding date in Philippine time">{(["days", "hours", "minutes", "seconds"] as const).map(unit => <div key={unit}><span>{count ? String(count[unit]).padStart(2, "0") : "··"}</span><small>{unit}</small></div>)}</div>}<p className="fine-print">Counting down to our wedding date, Philippine time.</p></div>;
}
