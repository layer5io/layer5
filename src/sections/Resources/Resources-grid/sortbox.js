import React from "react";
import { HiOutlineChevronDown } from "@react-icons/all-files/hi/HiOutlineChevronDown";
import { useStyledDarkMode } from "../../../theme/app/useStyledDarkMode";
import { Field } from "./sortbox.style";

const SortBox = ({ id, value, onChange, options }) => {
  const { isDark } = useStyledDarkMode();

  return (
    <Field $isDark={isDark}>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label="sort resources"
      >
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
            disabled={option.disabled}
          >
            {option.label}
          </option>
        ))}
      </select>
      <HiOutlineChevronDown className="sort-chevron" aria-hidden="true" />
    </Field>
  );
};

export default SortBox;
