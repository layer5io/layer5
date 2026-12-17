/* eslint-env node */

const REQUIRED_FIELD_MESSAGE = "Please fill-in this field";

/**
 * Sets the required-field message only when the input is empty so native
 * type="email" validation messages are not overwritten on malformed emails.
 */
const handleRequiredEmailInvalid = (event) => {
  const input = event?.target;
  if (!input || typeof input.setCustomValidity !== "function") {
    return;
  }
  input.setCustomValidity(
    input.validity?.valueMissing ? REQUIRED_FIELD_MESSAGE : "",
  );
};

/**
 * Clears custom validity errors on subsequent user input.
 */
const clearCustomValidity = (event) => {
  const input = event?.target;
  if (input && typeof input.setCustomValidity === "function") {
    input.setCustomValidity("");
  }
};

module.exports = {
  REQUIRED_FIELD_MESSAGE,
  handleRequiredEmailInvalid,
  clearCustomValidity,
};
