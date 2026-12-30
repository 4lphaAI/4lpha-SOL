"use client";
import { useLabKept } from "./StratsNavLink";
import s from "./NewBadge.module.css";

/** "New" on what Sigma Lab brought (operator, 2026-12-29): the chat, the page of strategies and the card. Only where the lab is on. */
export function NewBadge({ title = false }: { /** Behind a title in place of over a link. */ readonly title?: boolean }) {
  return useLabKept() ? <span className={title ? `${s.at} ${s.title}` : s.at}><span className={s.badge}>New</span></span> : null;
}
