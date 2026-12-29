/* eslint-env node */

const memberStatuses = new Set(["active", "inactive", "all"]);

const isCategoryOption = (option) => !option?.value;

const getNextMemberSelection = (selection, actionMeta = {}) => {
  const { action, option } = actionMeta;
  const selected = (selection ?? []).filter(
    (selectedOption) => !isCategoryOption(selectedOption),
  );

  if (action === "select-option" && memberStatuses.has(option?.value)) {
    return selected.filter(
      ({ value }) => !memberStatuses.has(value) || value === option.value,
    );
  }

  return selected;
};

module.exports = {
  getNextMemberSelection,
  isCategoryOption,
};
