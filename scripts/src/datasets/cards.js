// What a result in the list of datasets shows, from the row the query function
// returns for it (cardRow in netlify/functions/query/index.mjs).

const RISK_ORDER = ["hazard", "exposure", "vulnerability", "loss"];
// Beyond this many countries, a result gives their number.
const COUNTRIES_NAMED = 3;

const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

// The components of the dataset, in the order of the catalogue.
export function riskTypes(dataset) {
  const types = [dataset.risk_data_type ?? []].flat().map((type) => String(type).toLowerCase());
  return RISK_ORDER.filter((type) => types.includes(type));
}

export function riskTitles(dataset) {
  return riskTypes(dataset).map(capitalize).join(", ");
}

// "Kenya", "Kenya, Uganda" or "12 countries".
export function placeOf(dataset) {
  const countries = [dataset.countries ?? []].flat().filter((country) => country?.title);
  if (countries.length > COUNTRIES_NAMED) return `${countries.length} countries`;
  return countries.map((country) => country.title).join(", ");
}

// Licenses that are only given as a link have the link as title.
export function licenseOf(dataset) {
  const title = dataset.license_title ?? "";
  if (!title) return null;
  if (/^https?:\/\//.test(title)) return { title: "Custom license", url: dataset.license_url || title };
  return { title, url: dataset.license_url || null };
}

export function filesOf(dataset) {
  const count = dataset.files ?? 0;
  return count ? `${count.toLocaleString("en")} file${count === 1 ? "" : "s"}` : "";
}

export default { riskTypes, riskTitles, placeOf, licenseOf, filesOf };
