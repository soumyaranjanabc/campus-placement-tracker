const fs = require("fs");

/**
 * Parses a simple CSV file (no quoted/escaped commas) into an array of
 * objects keyed by the header row. Good enough for the Kaggle placement
 * dataset, which has no embedded commas or quotes.
 */
function parseCsvFile(path) {
  const raw = fs.readFileSync(path, "utf-8").replace(/\r/g, "");
  const lines = raw.split("\n").filter((l) => l.trim().length > 0);
  const headers = lines[0].split(",").map((h) => h.trim());

  return lines.slice(1).map((line) => {
    const values = line.split(",");
    const row = {};
    headers.forEach((h, i) => {
      row[h] = values[i] !== undefined ? values[i].trim() : "";
    });
    return row;
  });
}

module.exports = { parseCsvFile };
