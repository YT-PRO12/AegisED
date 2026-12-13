// PostgreSQL LIKE treats backslash as its default escape character.
function literalSearch(value) {
  if (typeof value !== "string") {
    throw new TypeError("Search value must be a string");
  }
  return "%" + value.replace(/[\\%_]/g, "\\function literalSearch(value) {
  return "%" + value.replace(/[\\%_]/g, "\\$&") + "%";
}
") + "%";
}
module.exports = { literalSearch };
