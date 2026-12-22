import React from "react";

// Libraries
import Select from "react-select";

// Components
import { Container } from "../../../reusecore/Layout";
import PageHeader from "../../../reusecore/PageHeader";
import { selectStyles, dropdownTheme } from "./membersGrid.style";
import { DropdownWrapper } from "../../../components/dropdownLayouts/labels.style";

const Dropdown = (props) => {
  return (
    <>
      <PageHeader
        title="Meet our Community Members"
        path="Community > Members"
        subtitle="A warm and welcoming collection of open sourcers"
      />
      <Container>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            width: "100%",
          }}
        >
          <Select
            name="Filter Members"
            isSearchable={false}
            styles={selectStyles}
            options={props.options}
            value={props.members}
            onChange={props.handleChange}
            theme={dropdownTheme}
            formatOptionLabel={(option) => (
              <DropdownWrapper>
                <div className={option.className}>{option.label}</div>
              </DropdownWrapper>
            )}
            isMulti
          />
        </div>

        <br />
      </Container>
    </>
  );
};

export default Dropdown;
