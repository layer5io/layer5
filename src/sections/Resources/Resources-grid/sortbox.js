import React, { useEffect, useRef, useState } from "react";
import { SistentThemeProvider, useTheme } from "@sistent/sistent";
import { useStyledDarkMode } from "../../../theme/app/useStyledDarkMode";
import { Field } from "./sortbox.style";

const SortField = ({ id, value, onChange, options }) => {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const current =
    options.find((option) => option.value === value) ?? options[0];

  useEffect(() => {
    const close = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const choose = (next) => {
    onChange({ target: { value: next } });
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <Field
      ref={rootRef}
      $text={theme.palette.text.primary}
      $fill={theme.palette.background.paper}
      $border={theme.palette.text.secondary}
      $focus={theme.palette.primary.main}
      $hover={theme.palette.action.hover}
    >
      <span id={`${id}-label`}>Sort By</span>
      <button
        ref={triggerRef}
        type="button"
        className="sort-button"
        aria-labelledby={`${id}-label ${id}-value`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((isOpen) => !isOpen)}
      >
        <span id={`${id}-value`}>{current.label}</span>
      </button>
      {open && (
        <ul
          className="sort-menu"
          role="listbox"
          aria-labelledby="resource-sort-label"
        >
          {options.map((option) => (
            <li key={option.value}>
              <button
                type="button"
                className="sort-option"
                role="option"
                aria-selected={option.value === value}
                onClick={() => choose(option.value)}
              >
                {option.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </Field>
  );
};

const SortBox = (props) => {
  const { isDark } = useStyledDarkMode();

  return (
    <SistentThemeProvider
      initialMode={isDark ? "dark" : "light"}
      key={isDark ? "dark" : "light"}
    >
      <SortField {...props} />
    </SistentThemeProvider>
  );
};

export default SortBox;
