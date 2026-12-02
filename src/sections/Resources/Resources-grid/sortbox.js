import React from "react";
import { SistentThemeProvider, useTheme } from "@sistent/sistent";
import { useStyledDarkMode } from "../../../theme/app/useStyledDarkMode";
import { Field } from "./sortbox.style";

const SortField = ({ id, value, onChange, options }) => {
  const theme = useTheme();

  return (
    <Field
      $text={theme.palette.text.primary}
      $fill={theme.palette.background.paper}
      $border={theme.palette.text.secondary}
      $focus={theme.palette.primary.main}
      $hover={theme.palette.action.hover}
    >
      <label htmlFor={id}>Sort By</label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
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
