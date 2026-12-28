/* eslint-env node */

// GitHub usernames allow only alphanumeric characters and hyphens (no underscores),
// whereas Twitter/X handles allow alphanumeric characters and underscores.
const GITHUB_PROFILE_URL_PATTERN =
  "[Hh][Tt][Tt][Pp][Ss]?:\\/\\/(?:[Ww]{3}\\.)?[Gg][Ii][Tt][Hh][Uu][Bb]\\.[Cc][Oo][Mm]\\/[A-Za-z0-9\\-]+\\/?";

const TWITTER_PROFILE_URL_PATTERN =
  "[Hh][Tt][Tt][Pp][Ss]?:\\/\\/(?:[Ww]{3}\\.)?(?:[Tt][Ww][Ii][Tt][Tt][Ee][Rr]|[Xx])\\.[Cc][Oo][Mm]\\/[A-Za-z0-9_]+\\/?";

module.exports = {
  GITHUB_PROFILE_URL_PATTERN,
  TWITTER_PROFILE_URL_PATTERN,
};
