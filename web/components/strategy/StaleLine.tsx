import { when } from "./simText";
import s from "./LabCard.module.css";

/** Under figures that could not be read again: how old they are. */
export function StaleLine({ failed, readAt }: { readonly failed: boolean; readonly readAt: number | null }) {
  return failed && readAt !== null ? <p className={s.quiet} role="status">Could not refresh. These figures are from {when(readAt)}.</p> : null;
}
/** The button that was pressed goes away when a question takes its place: the keyboard goes on at the safe answer. */
export const focusOnce = (el: HTMLButtonElement | null): void => el?.focus();
