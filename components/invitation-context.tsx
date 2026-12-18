"use client";
import { createContext, useContext } from "react";

export const InvitationOpenContext = createContext(false);
export function useInvitationOpened() {
  return useContext(InvitationOpenContext);
}
