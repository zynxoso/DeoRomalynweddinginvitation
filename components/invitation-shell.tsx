"use client";
import { startTransition, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Heart, Menu, X } from "lucide-react";
import { Botanical } from "@/components/botanical";
import { InvitationOpenContext } from "@/components/invitation-context";
import { wedding } from "@/config/wedding";

const links = [["The day", "#the-day"], ["Our moments", "#our-moments"], ["Entourage", "#entourage"], ["Dress code", "#dress-code"]];
const prefersReducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function InvitationShell({ children }: { children: React.ReactNode }) {
  const [entrance, setEntrance] = useState(true);
  const [opened, setOpened] = useState(false);
  const [opening, setOpening] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [menu, setMenu] = useState(false);
  const openButton = useRef<HTMLButtonElement>(null);
  const skipButton = useRef<HTMLButtonElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!entrance) return;
    openButton.current?.focus({ preventScroll: true });
  }, [entrance]);

  useEffect(() => {
    if (!opening) return;
    // Unhide the hero behind the envelope after the click frame paints so INP
    // stays immediate while the hero loads well before the fade-out begins.
    const prepareId = setTimeout(() => {
      setPreparing(true);
      startTransition(() => setOpened(true));
    }, 60);
    // Keep the stationery open while the dialog fades out.
    const exitId = setTimeout(() => setExiting(true), 1750);
    return () => {
      clearTimeout(prepareId);
      clearTimeout(exitId);
    };
  }, [opening]);

  useEffect(() => {
    if (!exiting) return;
    const id = setTimeout(() => {
      setEntrance(false);
      setExiting(false);
      setPreparing(false);
      document.getElementById("couple-names")?.focus({ preventScroll: true });
    }, 650);
    return () => clearTimeout(id);
  }, [exiting]);

  function finishImmediately() {
    setOpening(false);
    setPreparing(false);
    setExiting(false);
    setEntrance(false);
    startTransition(() => setOpened(true));
    requestAnimationFrame(() => document.getElementById("couple-names")?.focus({ preventScroll: true }));
  }

  function openEntrance() {
    if (prefersReducedMotion()) finishImmediately();
    else setOpening(true);
  }

  function skipEntrance() {
    if (prefersReducedMotion()) finishImmediately();
    else {
      setExiting(true);
      startTransition(() => setOpened(true));
    }
  }

  function replay() {
    window.scrollTo({ top: 0, behavior: "instant" });
    setOpening(false);
    setPreparing(false);
    setExiting(false);
    setEntrance(true);
    setMenu(false);
  }

  const revealed = !entrance || exiting;

  // Observe below-the-fold .reveal elements only once the invitation opens,
  // avoiding 29 separate client boundaries and initial-load observer work.
  useEffect(() => {
    if (!revealed) return;
    const nodes = document.querySelectorAll<HTMLElement>(".reveal:not(.is-revealed)");
    if (nodes.length === 0) return;
    if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
      nodes.forEach(node => node.classList.add("is-revealed"));
      return;
    }
    const observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (entry.isIntersecting && (entry.intersectionRatio >= 0.12 || entry.boundingClientRect.height > window.innerHeight * 0.8)) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: [0, 0.12] }
    );
    nodes.forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, [revealed]);

  return <InvitationOpenContext.Provider value={opened}>
    <div inert={entrance && !exiting} className={`guest-view ${revealed ? "is-open" : ""}${preparing ? " is-preparing" : ""}`}>
      <a href="#main" className="skip-link">Skip to invitation</a>
      <header className="site-header">
        <a href="#home" className="monogram" aria-label="Deo and Romalyn, home">D<span>&</span>R</a>
        <span className="header-date">{wedding.headerDate}</span>
        <nav className="desktop-nav" aria-label="Main navigation">{links.map(([label, href]) => <a key={href} href={href}>{label}</a>)}<a className="nav-rsvp" href="#rsvp">RSVP <ArrowUpRight size={14} /></a></nav>
        <button ref={menuButton} className="menu-button" aria-expanded={menu} aria-controls="mobile-navigation" aria-label={menu ? "Close menu" : "Open menu"} onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</button>
        {menu && <nav id="mobile-navigation" className="mobile-nav" aria-label="Mobile navigation" onKeyDown={e => { if (e.key === "Escape") { setMenu(false); menuButton.current?.focus(); } }}>{[...links, ["RSVP", "#rsvp"]].map(([label, href]) => <a key={href} href={href} onClick={() => setMenu(false)}>{label}<ArrowUpRight size={16} /></a>)}</nav>}
      </header>
      {children}
      <footer className="site-footer"><a className="monogram" href="#home" aria-label="Back to the beginning">D<span>&</span>R</a><span>With love, {wedding.names.first} & {wedding.names.second}</span><button onClick={replay}>Open the envelope again <Heart size={13} /></button></footer>
    </div>
    {entrance && <div className={`entrance${exiting ? " is-exiting" : ""}`} role="dialog" aria-modal="true" aria-labelledby="entrance-title" onKeyDown={e => {
      if (e.key === "Escape" && !opening && !exiting) openEntrance();
      if (e.key === "Tab") { e.preventDefault(); if (document.activeElement === openButton.current) skipButton.current?.focus(); else openButton.current?.focus(); }
    }}>
      <Botanical className="entrance-flower-left" eager fetchPriority="high" />
      <Botanical className="entrance-flower-right" eager />
      <div className="entrance-top"><span className="monogram">D<span>&</span>R</span><span>A WEDDING INVITATION</span></div>
      <div className="entrance-content"><p className="eyebrow">For you, with love</p><h1 id="entrance-title">A beautiful day.<br /><em>Our favorite people.</em></h1>
        <div className="envelope-stage" aria-hidden="true">
          <div className={`envelope ${opening ? "is-opening" : ""}`}>
            <div className="envelope-back" />
            <svg className="envelope-flap" viewBox="0 0 340 115" preserveAspectRatio="none"><path d="M0 0H340L170 115Z" fill="#e3e9da" stroke="#c7cfbb" /></svg>
            <div className="envelope-letter"><span>Deo & Romalyn</span><small>{wedding.dateLabel}</small></div>
            <svg className="envelope-front" viewBox="0 0 340 205" preserveAspectRatio="none">
              <path d="M0 0L170 109L340 0V205H0Z" fill="#e8ecdf" stroke="#c7cfbb" />
              <path d="M0 205L140 109Q170 89 200 109L340 205" fill="#e2e8d8" stroke="#c7cfbb" />
            </svg>
            <div className="wax-seal">D<span>&</span>R</div>
          </div>
        </div>
        <button ref={openButton} onClick={openEntrance} disabled={opening || exiting} className="button primary">{opening ? "With love…" : "Open invitation"}<ArrowUpRight size={16} /></button>
        <button ref={skipButton} className="entrance-skip" onClick={skipEntrance}>View invitation</button>
      </div><p className="entrance-date">{wedding.dayLabel} <span>·</span> {wedding.dateLabel}</p>
      {opening && <div className="petals" aria-hidden="true">{Array.from({ length: 7 }, (_, i) => <i key={i} style={{ left: `${15 + i * 12}%`, animationDelay: `${i * 0.07}s` }} />)}</div>}
    </div>}
  </InvitationOpenContext.Provider>;
}
