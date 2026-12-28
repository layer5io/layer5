/* eslint-env node */

const ALLOWED_IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "webp", "svg", "gif"];

const DATA_URI_ERROR =
  "Data URIs are not allowed. Please provide a URL, starting with http:// or https:// to an image file.";
const INVALID_URL_ERROR = "Please enter a URL to an image file.";
const INVALID_PROTOCOL_ERROR =
  "Please enter a URL starting with http:// or https:// to an image file.";
const INVALID_GOOGLE_DRIVE_ERROR =
  "Please provide a direct Google Drive file link. Right-click the file in Google Drive and select 'Get link' to get a shareable link that includes '/file/d/' in the URL.";
const INVALID_EXTENSION_ERROR =
  "URL must point to an image file (jpg, jpeg, png, svg, webp or gif).";

const VALID_GOOGLE_DRIVE_PATH = /^\/file\/d\/[^/]+\/(?:view|uc)$/;

const validatePictureUrl = (value) => {
  if (typeof value !== "string") {
    return undefined;
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return undefined;
  }

  if (/^data:/i.test(trimmed)) {
    return DATA_URI_ERROR;
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return INVALID_URL_ERROR;
  }

  if (parsed.protocol === "data:") {
    return DATA_URI_ERROR;
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return INVALID_PROTOCOL_ERROR;
  }

  if (parsed.hostname.toLowerCase() === "drive.google.com") {
    return VALID_GOOGLE_DRIVE_PATH.test(parsed.pathname)
      ? undefined
      : INVALID_GOOGLE_DRIVE_ERROR;
  }

  const rawSegment = parsed.pathname.split("/").pop() || "";
  let lastSegment;
  try {
    lastSegment = decodeURIComponent(rawSegment);
  } catch {
    return INVALID_URL_ERROR;
  }

  const dotIndex = lastSegment.lastIndexOf(".");
  const extension =
    dotIndex > 0 ? lastSegment.slice(dotIndex + 1).toLowerCase() : "";

  if (!ALLOWED_IMAGE_EXTENSIONS.includes(extension)) {
    return INVALID_EXTENSION_ERROR;
  }

  return undefined;
};

module.exports = {
  ALLOWED_IMAGE_EXTENSIONS,
  validatePictureUrl,
};
