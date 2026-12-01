import * as DataTableModule from "react-data-table-component";

const isReactType = (value) =>
  typeof value === "function" ||
  (value !== null &&
    typeof value === "object" &&
    typeof value.$$typeof === "symbol");

const resolveDataTable = (module) => {
  let candidate = module;

  for (let i = 0; i < 6; i += 1) {
    if (isReactType(candidate)) {
      return candidate;
    }
    if (!candidate || typeof candidate !== "object" || !candidate.default) {
      break;
    }
    candidate = candidate.default;
  }

  return module?.default ?? module;
};

const DataTable = resolveDataTable(DataTableModule);

export default DataTable;
