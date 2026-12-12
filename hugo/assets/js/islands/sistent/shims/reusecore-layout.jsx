// Stand-ins for src/reusecore/Layout Row and Col (MDX globals of the Sistent docs template). Styles: .row / .col in
// assets/css/sections/sistent.css.
import React from "react";

export const Row = ({
  className,
  children,
  $Vcenter,
  $Hcenter,
  style,
  ...props
}) => (
  <div
    className={["row", className].filter(Boolean).join(" ")}
    style={{
      ...(($Vcenter && { alignItems: "center" }) || {}),
      ...(($Hcenter && { justifyContent: "center" }) || {}),
      ...style,
    }}
    {...props}
  >
    {children}
  </div>
);

export const Col = ({
  className,
  children,
  $xs,
  $sm,
  $md,
  $lg,
  $xl,
  ...props
}) => (
  <div className={["col", className].filter(Boolean).join(" ")} {...props}>
    {children}
  </div>
);
