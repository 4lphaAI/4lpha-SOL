// The line a strategy card leaves behind when a tap changes it: what was picked.
import type { LabLog } from "@/lib/lab/thread";
import s from "./LogLine.module.css";

/** Older chats have lines without a text. */
export const LogLine = ({ log }: { readonly log: LabLog }) => (log.text ? <p className={s.line}><span>{log.text}</span></p> : null);
