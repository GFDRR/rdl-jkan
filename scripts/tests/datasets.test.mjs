import assert from "node:assert/strict";
import { test } from "node:test";

import { filesOf, licenseOf, placeOf, riskTitles, riskTypes } from "../src/datasets/cards.js";
import filtering, { presentOptions } from "../src/datasets/filtering.js";

test("results name the components in the catalogue's order", () => {
  const dataset = { risk_data_type: ["loss", "Exposure"] };
  assert.deepEqual(riskTypes(dataset), ["exposure", "loss"]);
  assert.equal(riskTitles(dataset), "Exposure, Loss");
  assert.deepEqual(riskTypes({ risk_data_type: "hazard" }), ["hazard"]);
});

test("results name up to three countries, then count them", () => {
  const countries = (n) => Array.from({ length: n }, (_, i) => ({ title: `C${i}` }));
  assert.equal(placeOf({ countries: countries(1) }), "C0");
  assert.equal(placeOf({ countries: countries(3) }), "C0, C1, C2");
  assert.equal(placeOf({ countries: countries(4) }), "4 countries");
  assert.equal(placeOf({}), "");
});

test("a license given only as a link shows as a custom license", () => {
  assert.deepEqual(licenseOf({ license_title: "https://example.org/terms" }), {
    title: "Custom license",
    url: "https://example.org/terms",
  });
  assert.deepEqual(licenseOf({ license_title: "CC-BY-4.0", license_url: "https://cc.org" }), {
    title: "CC-BY-4.0",
    url: "https://cc.org",
  });
  assert.equal(licenseOf({}), null);
  assert.equal(filesOf({ files: 1 }), "1 file");
  assert.equal(filesOf({ files: 1200 }), "1,200 files");
  assert.equal(filesOf({ files: 0 }), "");
});

test("filter values: selected first, then the most frequent, Not stated last", () => {
  // Built like the store, which keeps the getters.
  const store = Object.defineProperties({}, Object.getOwnPropertyDescriptors(filtering));
  Object.assign(store, {
    filters: { ...filtering.filters, project: ["b"] },
    filterOptions: {
      ...filtering.filterOptions,
      project: [
        { slug: "unknown", title: "Unknown", count: 900 },
        { slug: "a", title: "A", count: 3 },
        { slug: "b", title: "B", count: 1 },
        { slug: "c", title: "C", count: 7 },
      ],
    },
  });
  assert.deepEqual(
    presentOptions("project", store).map((item) => item.title),
    ["B", "C", "A", "Not stated"],
  );
  assert.deepEqual(
    store.activeFilterList,
    [{ type: "project", slug: "b", label: "Project", title: "B" }],
  );
});
