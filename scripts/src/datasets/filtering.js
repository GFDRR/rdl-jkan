const FILTER_TYPES = [
  "catalog",
  "countries",
  "risk_data_type",
  "geo_scale",
  "hazard_type",
  "license",
  "project",
];

const GEO_ORDER = ["global", "regional", "national", "sub-national"];
const RISK_ORDER = ["hazard", "exposure", "vulnerability", "loss"];

// The names of the filters, as the list of active filters shows them.
export const FILTER_LABELS = {
  risk_data_type: "Risk component",
  hazard_type: "Hazard type",
  geo_scale: "Geographical scale",
  countries: "Country",
  project: "Project",
  catalog: "Catalog",
  license: "License",
};

// The metadata gives no project or catalog for many datasets.
const NOT_STATED = "Not stated";
const titleOf = (item) => (item.title === "Unknown" ? NOT_STATED : item.title);

// Filter options are fetched from the query function (counts reflect the
// other active filters); this adds the `selected` flag and orders them: the
// selected ones first, then the most frequent, and "Not stated" last.
function presentOptions(type, store) {
  const raw = store.filterOptions[type] ?? [];
  const withSelected = () =>
    raw.map((item) => ({
      ...item,
      title: titleOf(item),
      selected: store.isFilterActive(type, item.slug),
    }));

  switch (type) {
    case "risk_data_type":
      return withSelected().sort(
        (a, b) => RISK_ORDER.indexOf(a.slug) - RISK_ORDER.indexOf(b.slug),
      );
    case "geo_scale": {
      const values = withSelected();
      const sortByGeo = (arr) =>
        arr.sort((a, b) => {
          const aIdx = GEO_ORDER.indexOf(a.title.toLowerCase());
          const bIdx = GEO_ORDER.indexOf(b.title.toLowerCase());
          if (aIdx === -1 && bIdx === -1) return a.title.localeCompare(b.title);
          if (aIdx === -1) return 1;
          if (bIdx === -1) return -1;
          return aIdx - bIdx;
        });
      return [
        ...sortByGeo(values.filter((v) => v.selected)),
        ...sortByGeo(values.filter((v) => !v.selected)),
      ];
    }
    default: {
      const rank = (item) => (item.selected ? 0 : item.title === NOT_STATED ? 2 : 1);
      return withSelected().sort(
        (a, b) =>
          rank(a) - rank(b) ||
          b.count - a.count ||
          a.title.localeCompare(b.title),
      );
    }
  }
}

export { FILTER_TYPES, presentOptions };

export default {
  filters: Object.fromEntries(FILTER_TYPES.map((type) => [type, []])),
  filterOptions: Object.fromEntries(FILTER_TYPES.map((type) => [type, []])),

  toggleFilter(filterType, value) {
    const idx = this.filters[filterType].indexOf(value);
    idx === -1
      ? this.filters[filterType].push(value)
      : this.filters[filterType].splice(idx, 1);
    this.currentPage = 1;
    this.refreshDisplay();
    this.scheduleOptionsRefresh();
  },

  isFilterActive(filterType, value) {
    return this.filters[filterType].includes(value);
  },

  clearFilters() {
    Object.keys(this.filters).forEach((k) => (this.filters[k] = []));
    this.currentPage = 1;
    this.refreshDisplay();
    this.scheduleOptionsRefresh();
  },

  get activeFilterCount() {
    return Object.values(this.filters).reduce(
      (sum, arr) => sum + arr.length,
      0,
    );
  },

  get hasActiveFilters() {
    return this.activeFilterCount > 0;
  },

  // The active filters, each with its name and the title of its value.
  get activeFilterList() {
    return Object.keys(FILTER_LABELS).flatMap((type) =>
      this.filters[type].map((slug) => {
        const item = this.filterOptions[type]?.find((option) => option.slug === slug);
        return {
          type,
          slug,
          label: FILTER_LABELS[type],
          title: item ? titleOf(item) : slug,
        };
      }),
    );
  },

  // The title of a hazard type, e.g. "Strong wind" for strong_wind.
  hazardTitle(slug) {
    const item = this.filterOptions.hazard_type?.find((option) => option.slug === slug);
    if (item) return item.title;
    const words = String(slug).replace(/[_-]+/g, " ");
    return words.charAt(0).toUpperCase() + words.slice(1);
  },

  getFilterOptions(type) {
    return presentOptions(type, this);
  },
};