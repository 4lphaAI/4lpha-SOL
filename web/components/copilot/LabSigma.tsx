import s from "./LabSigma.module.css";

/** Sigma in a lab coat with a test tube, for Sigma Lab. `works`: it shakes the tube, bubbles rise and it blinks. */
export const LabSigma = ({ works = false }: { readonly works?: boolean }) => <span aria-hidden="true" className={works ? `${s.lab} ${s.works}` : s.lab} />;
