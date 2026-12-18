"use client";
import dynamic from "next/dynamic";
import { useInvitationOpened } from "@/components/invitation-context";

const Gallery = dynamic(() => import("@/components/gallery").then(m => m.Gallery), { ssr: false });

export function DeferredGallery() {
  const opened = useInvitationOpened();
  if (!opened) return <div className="gallery-grid" aria-hidden="true" />;
  return <Gallery />;
}
