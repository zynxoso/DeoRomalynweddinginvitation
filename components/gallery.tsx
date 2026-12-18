"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Plus, X } from "lucide-react";
import { wedding } from "@/config/wedding";

function gallerySizes(index: number, total: number): string {
  const mobileFull = index < 2 || (index === total - 1 && total % 2 === 1);
  const desktopWide = index % 5 < 2;
  const mobile = mobileFull ? "92vw" : "46vw";
  const desktop = desktopWide ? "(max-width: 1290px) 46vw, 580px" : "(max-width: 1290px) 31vw, 380px";
  return `(max-width: 760px) ${mobile}, ${desktop}`;
}

export function Gallery() {
  const [selected, setSelected] = useState<number | null>(null);
  const [readySrc, setReadySrc] = useState<string | null>(null);
  const [previewSrc, setPreviewSrc] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);
  const photos = wedding.photos.gallery;
  const isOpen = selected !== null;

  useEffect(() => {
    const el = dialog.current;
    if (!isOpen || !el) return;
    if (!el.open) el.showModal();
    let frame2 = 0;
    const frame1 = requestAnimationFrame(() => {
      frame2 = requestAnimationFrame(() => el.classList.add("is-backdrop-ready"));
    });
    const blockScroll = (e: Event) => {
      if (e.target === el) e.preventDefault();
    };
    el.addEventListener("wheel", blockScroll, { passive: false });
    el.addEventListener("touchmove", blockScroll, { passive: false });
    return () => {
      cancelAnimationFrame(frame1);
      cancelAnimationFrame(frame2);
      el.classList.remove("is-backdrop-ready");
      el.removeEventListener("wheel", blockScroll);
      el.removeEventListener("touchmove", blockScroll);
    };
  }, [isOpen]);

  // Decode the full-resolution lightbox photograph off the interaction frame so
  // clicking or cycling photos paints immediately without blocking INP.
  useEffect(() => {
    if (selected === null) return;
    const targetSrc = photos[selected].src;
    let cancelled = false;
    let timerId: ReturnType<typeof setTimeout> | undefined;
    const rafId = requestAnimationFrame(() => {
      timerId = setTimeout(() => {
        if (cancelled) return;
        const preloader = new window.Image();
        preloader.decoding = "async";
        preloader.src = targetSrc;
        preloader.decode().catch(() => {}).finally(() => {
          if (!cancelled) setReadySrc(targetSrc);
        });
      }, 60);
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      if (timerId !== undefined) clearTimeout(timerId);
    };
  }, [selected, photos]);

  function openPhoto(index: number) {
    const thumb = triggers.current[index]?.querySelector("img");
    setPreviewSrc(thumb?.currentSrc || null);
    setReadySrc(null);
    setSelected(index);
  }

  function close() {
    const previous = selected;
    dialog.current?.close();
    setSelected(null);
    setReadySrc(null);
    setPreviewSrc(null);
    if (previous !== null) triggers.current[previous]?.focus({ preventScroll: true });
  }

  function next(step: number) {
    const nextIndex = selected === null ? 0 : (selected + step + photos.length) % photos.length;
    const thumb = triggers.current[nextIndex]?.querySelector("img");
    setPreviewSrc(thumb?.currentSrc || null);
    setReadySrc(null);
    setSelected(nextIndex);
  }

  const activePhoto = selected !== null ? photos[selected] : null;
  const showFullImage = activePhoto !== null && readySrc === activePhoto.src;

  return <><div className="gallery-grid">{photos.map((photo, i) => <figure key={photo.src} className={`gallery-item gallery-item-${i + 1}`}><button ref={el => { triggers.current[i] = el; }} onClick={() => openPhoto(i)} aria-label={`Enlarge photo: ${photo.alt}`}><Image src={photo.src} alt={photo.alt} fill style={{ objectPosition: photo.position }} quality={80} sizes={gallerySizes(i, photos.length)} /><span className="photo-plus"><Plus size={19} /></span></button><figcaption>{photo.caption}</figcaption></figure>)}</div>
    <dialog ref={dialog} className="lightbox" aria-label="Couple photographs" onCancel={e => { e.preventDefault(); close(); }} onClick={e => { if (e.target === e.currentTarget) close(); }} onKeyDown={e => { if (e.key === "ArrowRight") next(1); if (e.key === "ArrowLeft") next(-1); }}>
      {activePhoto && selected !== null && <><button className="lightbox-close icon-button" aria-label="Close photo viewer" onClick={close}><X /></button><div className="lightbox-image" style={previewSrc && !showFullImage ? { backgroundImage: `url("${previewSrc}")`, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center" } : undefined}>{showFullImage && <Image key={activePhoto.src} src={activePhoto.src} alt={activePhoto.alt} fill unoptimized loading="eager" decoding="async" style={{ objectFit: "contain" }} />}</div><div className="lightbox-controls"><button className="icon-button" aria-label="Previous photo" onClick={() => next(-1)}><ArrowLeft /></button><p aria-live="polite">{activePhoto.caption}<span>{selected + 1} / {photos.length}</span></p><button className="icon-button" aria-label="Next photo" onClick={() => next(1)}><ArrowRight /></button></div><a className="lightbox-original text-link" href={activePhoto.src} target="_blank" rel="noreferrer">View full-resolution photo <ArrowUpRight size={14} /></a></>}
    </dialog></>;
}
