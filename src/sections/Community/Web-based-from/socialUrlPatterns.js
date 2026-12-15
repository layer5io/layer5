/* eslint-env node */

const GITHUB_PROFILE_URL_PATTERN =
  "[Hh][Tt][Tt][Pp][Ss]?:\\/\\/(?:[Ww]{3}\\.)?[Gg][Ii][Tt][Hh][Uu][Bb]\\.[Cc][Oo][Mm]\\/[A-Za-z0-9_\\-]+\\/?";

const TWITTER_PROFILE_URL_PATTERN =
  "[Hh][Tt][Tt][Pp][Ss]?:\\/\\/(?:[Ww]{3}\\.)?(?:[Tt][Ww][Ii][Tt][Tt][Ee][Rr]|[Xx])\\.[Cc][Oo][Mm]\\/[A-Za-z0-9_]+\\/?";

module.exports = {
  GITHUB_PROFILE_URL_PATTERN,
  TWITTER_PROFILE_URL_PATTERN,
};
