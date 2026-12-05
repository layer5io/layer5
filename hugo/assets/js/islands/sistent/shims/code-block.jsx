// Stand-in for src/components/CodeBlock inside React demos (ClickAwayListener and Popper "all" demos render code
// samples themselves). Same markup as the converter's static blocks: a plain <pre>, collapsible behind the
// "Show Code" checkbox (CSS in assets/css/sections/sistent.css).
import React, { useId, useState } from "react";

export function CodeBlock({ code, codeString, language = "jsx", collapsible = false, name }) {
  const auto = useId();
  const id = `toggle-${name || auto.replace(/:/g, "")}`;
  const [open, setOpen] = useState(false);
  const text = (codeString || code || "").replace(/(?:\r?\n[^\S\r\n]*)+$/, "");
  const pre = <pre className={`language-${language}`}><code>{text}</code></pre>;
  if (!collapsible) return pre;
  return (
    <div className="show-code">
      <input type="checkbox" id={id} checked={open} onChange={() => setOpen(!open)} />
      <label htmlFor={id}>Show Code</label>
      {open ? pre : null}
    </div>
  );
}
export default CodeBlock;
