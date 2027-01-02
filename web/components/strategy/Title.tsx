import type { PublicEntry } from "@4lpha/strategy-engine";
import s from "./Title.module.css";

/** The name of a public strategy in one line. A long one is cut, its number never. */
export const Title = ({ entry: e }: { readonly entry: Pick<PublicEntry, "name" | "number"> }) => <span className={s.title}><span>{e.name}</span>{e.number > 1 && <>{" "}<b>#{e.number}</b></>}</span>;
