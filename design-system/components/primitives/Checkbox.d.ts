import React from "react";

export interface CheckboxProps {
  checked?: boolean;
  /** Always-on and non-interactive — a permission that is part of the agent's contract. */
  locked?: boolean;
  onChange?: (checked: boolean) => void;
  /** The sentence. Write it as something the agent may do, not a setting name. */
  children: React.ReactNode;
}

export declare function Checkbox(props: CheckboxProps): JSX.Element;
