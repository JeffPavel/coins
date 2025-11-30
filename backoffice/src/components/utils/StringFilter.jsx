import React, {
  useEffect,
  useMemo,
  useState,
  useImperativeHandle,
  forwardRef,
  useRef,
} from "react";
import "../../css/StringFilter.css";

/**
 * Props: provided by ag-Grid via params in init(params)
 * See the methods we expose via useImperativeHandle below:
 * - isFilterActive()
 * - doesFilterPass(params)
 * - getModel()
 * - setModel(model)
 * - afterGuiAttached? (optional)
 *
 * Usage in columnDef: { field: 'country', filter: true, filterFramework: MySetFilter }
 */

const StringFilter = forwardRef((props, ref) => {
  const paramsRef = useRef(null);

  // local state
  const [allValues, setAllValues] = useState([]); // [{value, selected}]
  const [visibleValues, setVisibleValues] = useState([]); // values filtered by search
  const [searchText, setSearchText] = useState("");
  const [selectAllChecked, setSelectAllChecked] = useState(true);

  // helper to collect distinct values from grid data
  const collectDistinctValues = (params) => {
    const map = new Map();
    const valueGetter = params.valueGetter || ((node) => node.data && node.data[params.colDef.field]);

    params.api.forEachNode((node) => {
      const value = params.valueGetter
        ? params.valueGetter({ node, data: node.data, colDef: params.colDef, column: params.column })
        : node.data && node.data[params.colDef.field];

      // treat null/undefined as empty string (optional)
      const key = value == null ? "" : value;
      if (!map.has(key)) map.set(key, key);
    });

    // sort alphabetically (optional)
    const arr = Array.from(map.values()).sort((a, b) =>
      String(a).localeCompare(String(b), undefined, { sensitivity: "base" })
    );

    // initialize as selected
    const items = arr.map((v) => ({ value: v, selected: true }));
    return items;
  };

  // init from grid
  const init = (params) => {
    paramsRef.current = params;
    const items = collectDistinctValues(params);
    setAllValues(items);
    setVisibleValues(items);
    setSelectAllChecked(items.length > 0 ? items.every((i) => i.selected) : true);
  };

  // when grid rows change externally, refresh the distinct values:
  useEffect(() => {
    if (!paramsRef.current) return;
    const listener = () => {
      const items = collectDistinctValues(paramsRef.current);
      // we want to preserve selection for matching values; otherwise default selected=true
      const existing = new Map(allValues.map((it) => [String(it.value), it.selected]));
      const merged = items.map((it) => ({ value: it.value, selected: existing.get(String(it.value)) ?? true }));
      setAllValues(merged);
      applySearchFilter(searchText, merged);
      setSelectAllChecked(merged.length > 0 ? merged.every((i) => i.selected) : true);
      // notify grid that filter values changed
      // paramsRef.current.filterChangedCallback(); // not needed here; selection stayed
    };

    // subscribe to rowData changes or model updates
    paramsRef.current.api.addEventListener("rowDataChanged", listener);
    paramsRef.current.api.addEventListener("modelUpdated", listener);

    return () => {
      if (paramsRef.current) {
        paramsRef.current.api.removeEventListener("rowDataChanged", listener);
        paramsRef.current.api.removeEventListener("modelUpdated", listener);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allValues, searchText]);

  // utility: apply search text to allValues -> visibleValues
  const applySearchFilter = (text, sourceAllValues = allValues) => {
    const t = String(text || "").trim().toLowerCase();
    if (!t) {
      setVisibleValues(sourceAllValues);
      return;
    }
    const filtered = sourceAllValues.filter((it) => String(it.value).toLowerCase().includes(t));
    setVisibleValues(filtered);
  };

  // handlers
  const onSearchChange = (e) => {
    const t = e.target.value;
    setSearchText(t);
    applySearchFilter(t);
  };

  const toggleValue = (value) => {
    const updated = allValues.map((it) =>
      String(it.value) === String(value) ? { ...it, selected: !it.selected } : it
    );
    setAllValues(updated);
    applySearchFilter(searchText, updated);
    setSelectAllChecked(updated.every((i) => i.selected));
    // tell grid filter changed
    paramsRef.current?.filterChangedCallback();
  };

  const onSelectAllToggle = () => {
    const newChecked = !selectAllChecked;
    const updated = allValues.map((it) => ({ ...it, selected: newChecked }));
    setAllValues(updated);
    applySearchFilter(searchText, updated);
    setSelectAllChecked(newChecked);
    paramsRef.current?.filterChangedCallback();
  };

  // Expose required filter interface to ag-Grid via ref:
  useImperativeHandle(ref, () => ({
    // whether the filter is active
    isFilterActive() {
      // active if not all selected AND there is at least one value
      if (!allValues || allValues.length === 0) return false;
      return !allValues.every((it) => it.selected);
    },

    doesFilterPass(params) {
      // params has node and data
      const value = paramsRef.current?.valueGetter
        ? paramsRef.current.valueGetter({ node: params.node, data: params.data, colDef: paramsRef.current.colDef, column: paramsRef.current.column })
        : params.data && params.data[paramsRef.current.colDef.field];

      // if all values selected -> allow
      if (!allValues || allValues.length === 0) return true;
      const match = allValues.find((it) => String(it.value) === String(value == null ? "" : value));
      return match ? match.selected : false;
    },

    getModel() {
      // return array of excluded or included values — simple model: selected values
      if (!allValues) return null;
      return {
        selected: allValues.filter((it) => it.selected).map((it) => it.value),
      };
    },

    setModel(model) {
      if (!model) return;
      const sel = new Set((model.selected || []).map((v) => String(v)));
      const updated = allValues.map((it) => ({ ...it, selected: sel.has(String(it.value)) }));
      setAllValues(updated);
      applySearchFilter(searchText, updated);
      setSelectAllChecked(updated.every((i) => i.selected));
      // notify grid
      paramsRef.current?.filterChangedCallback();
    },

    // optional lifecycle hooks:
    afterGuiAttached() {
      // focus search input perhaps
      const el = document.querySelector(".my-set-filter input[type='search']");
      if (el) el.focus();
    },
  }));

  // initialize once when params available
  useEffect(() => {
    if (props && props.filterParams && props.filterParams.initCalled) {
      /* noop - compatibility path */
    }
  }, []);

  // ag-Grid calls init(params) when mounting filter. We must implement it.
  // For filterFramework in community edition, ag-Grid calls `new` then calls `init` only when using class? But React filterFramework provides params as props.
  // ag-Grid passes params as props in React filter components: props.api, props.colDef, etc. So we use props to init.
  useEffect(() => {
    // ag-Grid passes params in props; check and call init manually:
    if (props && props.api && !paramsRef.current) {
      init(props);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props]);

  // Render UI
  return (
    <div className="my-set-filter">
      <input
        type="search"
        placeholder="Search..."
        value={searchText}
        onChange={onSearchChange}
        className="my-set-filter-search"
        aria-label="Search filter values"
      />
      <div className="my-set-filter-controls">
        <label>
          <input type="checkbox" checked={selectAllChecked} onChange={onSelectAllToggle} /> Select all
        </label>
      </div>
      <div className="my-set-filter-list" role="list">
        {visibleValues.length === 0 && <div className="no-values">No values</div>}
        {visibleValues.map((it) => (
          <label className="value-row" key={String(it.value)} role="listitem">
            <input
              type="checkbox"
              checked={it.selected}
              onChange={() => toggleValue(it.value)}
            />
            <span className="value-text">{String(it.value)}</span>
          </label>
        ))}
      </div>
    </div>
  );
});

export { StringFilter };
