// Stand-in for src/reusecore/Button (the Gatsby site's styled button), used by a few Sistent doc demos
// (stepper, link, text-input). Renders the site's .btn classes (assets/css/main.css), which port the same styles:
// $primary → .btn-primary (yellow), $secondary → .btn-secondary (green), default → .btn (green).
import React from "react";
import { base } from "../../lib/dom.js";

export default function Button({ className, children, title, icon, $primary, $secondary, $url, $external, onClick, ...props }) {
  const cls = ["btn", $primary && "btn-primary", $secondary && "btn-secondary", "appion__btn", className].filter(Boolean).join(" ");
  const domProps = Object.fromEntries(Object.entries(props).filter(([k]) => !k.startsWith("$")));
  const button = (
    <button type="button" className={cls} onClick={onClick} {...domProps}>
      {children}
      {icon ? <img src={icon} alt={title} /> : null}
      {title}
    </button>
  );
  if (!$url) return button;
  const href = $url.startsWith("/") && !$url.startsWith("//") ? `${base}${$url.slice(1)}` : $url;
  return $external ? <a href={href} target="_blank" rel="noreferrer">{button}</a> : <a href={href}>{button}</a>;
}
