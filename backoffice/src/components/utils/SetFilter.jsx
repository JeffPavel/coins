import React, {
    forwardRef,
    useState,
    useRef,
    useImperativeHandle,
    useLayoutEffect,
    useEffect,
    useMemo,
} from 'react';

/**
 * A robust, from-scratch SetFilter component.
 * It stores its model in a ref to avoid stale state.
 */
const SetFilter = forwardRef((props, ref) => {
    const { api, columnApi, colDef, column, context } = props;

    // A ref to hold the latest props, preventing stale callbacks.
    const paramsRef = useRef(props);
    useLayoutEffect(() => {
        paramsRef.current = props;
    });

    // The single source of truth for the filter's state.
    // We store this in a ref so AG-Grid's methods can always access the latest version.
    const filterModelRef = useRef({
        allOptions: [],       // The master list of all unique values
        filterState: new Map(), // Map of {value => {selected: boolean}}
    });

    // We use a simple state value to force a React re-render when we update the ref.
    const [renderId, setRenderId] = useState(0);
    const forceRender = () => setRenderId((id) => id + 1);

    // State for the search text input.
    const [search, setSearch] = useState('');

    /**
     * Rebuilds the list of all unique values from the grid data.
     * It preserves the existing selection state.
     */
    const rebuildFilterList = () => {
        const allValues = new Set();
        const field = colDef.field;
        
        api.forEachNode((node) => {
            // Get the value using the field or filterValueGetter
            let value;
            if (colDef.filterValueGetter) {
                value = colDef.filterValueGetter({
                    node: node,
                    data: node.data,
                    colDef: colDef,
                    column: column,
                    api: api,
                    columnApi: columnApi,
                    context: context
                });
            } else if (field) {
                value = node.data?.[field];
            } else {
                value = node.data;
            }
            allValues.add(value);
        });

        const newOptions = Array.from(allValues).sort((a, b) =>
            String(a).localeCompare(String(b))
        );
        const oldState = filterModelRef.current.filterState;
        const newFilterState = new Map();

        for (const option of newOptions) {
            // If an option existed before, keep its state.
            // If it's new, default it to 'selected'.
            const state = oldState.get(option);
            newFilterState.set(option, { selected: state ? state.selected : true });
        }

        // Update the single source of truth
        filterModelRef.current = {
            allOptions: newOptions,
            filterState: newFilterState,
        };

        // Trigger a re-render to show the new list
        forceRender();
    };

    // This effect runs ONCE on mount to build the initial list.
    // It also adds a listener to rebuild the list if rowData changes.
    useEffect(() => {
        rebuildFilterList();

        api.addEventListener('rowDataChanged', rebuildFilterList);
        return () => api.removeEventListener('rowDataChanged', rebuildFilterList);
    }, [api, colDef, column, columnApi, context]); // Add all params used in rebuild

    // --- AG-Grid Interface Methods ---

    useImperativeHandle(ref, () => ({
        /**
         * Returns true if the filter is active.
         * The filter is active if any option is unselected.
         */
        isFilterActive() {
            for (const state of filterModelRef.current.filterState.values()) {
                if (!state.selected) {
                    return true;
                }
            }
            return false;
        },

        /**
         * Called by AG-Grid for each row.
         * Returns true if the row should be included.
         */
        doesFilterPass(params) {
	        console.log('--doesFilterPass: ');
			console.log(params);
            const { filterState } = filterModelRef.current;
            
            // Get the value - try valueGetter first (it's already bound), then filterValueGetter, then field
            let value;
            if (typeof params.valueGetter === 'function') {
                value = params.valueGetter();
            } else if (params.colDef.filterValueGetter) {
                value = params.colDef.filterValueGetter(params);
            } else if (params.colDef.field) {
                value = params.data?.[params.colDef.field];
            } else {
                value = params.data;
            }
            
            const state = filterState.get(value);
            
            // If the value exists in our map, return its selected state.
            // If it's a new/unknown value, it's filtered out (returns false).
            return state ? state.selected : false;
        },

        /**
         * Gets the filter's state for saving.
         */
        getModel() {
            if (!this.isFilterActive()) {
                return null;
            }
            const selectedValues = [];
            for (const [val, state] of filterModelRef.current.filterState.entries()) {
                if (state.selected) {
                    selectedValues.push(val);
                }
            }
            return { selected: selectedValues };
        },

        /**
         * Sets the filter's state from a saved model.
         */
        setModel(model) {
            const { allOptions } = filterModelRef.current;
            const newFilterState = new Map();

            if (!model || !model.selected) {
                // No model means "Select All"
                for (const option of allOptions) {
                    newFilterState.set(option, { selected: true });
                }
            } else {
                // A model is provided
                const selectedSet = new Set(model.selected);
                for (const option of allOptions) {
                    newFilterState.set(option, { selected: selectedSet.has(option) });
                }
            }

            filterModelRef.current.filterState = newFilterState;
            forceRender();
        },
    }), []); // Add empty dependency array here

    // --- UI Event Handlers ---

    const { allOptions, filterState } = filterModelRef.current;

    /**
     * Toggles a single option's "selected" state.
     */
    const toggleOption = (option) => {
        const oldState = filterState.get(option);
        const newState = { selected: !oldState.selected };
        
        // Create a new map (immutability) and update the ref
        const newFilterState = new Map(filterState);
        newFilterState.set(option, newState);
        filterModelRef.current.filterState = newFilterState;
        
        // Notify the grid and force a re-render
        api.onFilterChanged();
        forceRender();
    };

    // Calculate "Select All" state from the ref
    const isAllSelected = useMemo(() => {
        for (const state of filterState.values()) {
            if (!state.selected) return false;
        }
        return true;
    }, [filterState, renderId]); // Re-calculate when state changes

    /**
     * Toggles all options to the opposite of the current "Select All" state.
     */
    const toggleSelectAll = () => {
        const newSelectState = !isAllSelected;
        const newFilterState = new Map();
        
        for (const option of allOptions) {
            newFilterState.set(option, { selected: newSelectState });
        }
        
        filterModelRef.current.filterState = newFilterState;
        
        // Notify the grid and force a re-render
        api.onFilterChanged();
        forceRender();
    };

    // Calculate the options visible in the list based on search
    const visibleOptions = useMemo(() => {
        if (!search) {
            return allOptions;
        }
        const s = search.toLowerCase();
        return allOptions.filter((o) => String(o).toLowerCase().includes(s));
    }, [allOptions, search, renderId]);

    // --- Render ---

    return (
        <div style={{ padding: '4px 8px', width: '200px', backgroundColor: '#fff', border: '1px solid #ccc' }}>
            <div style={{ marginBottom: '4px' }}>
                <input
                    style={{ width: '100%', boxSizing: 'border-box' }}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search..."
                />
            </div>
            <div style={{ marginBottom: '4px' }}>
                <label>
                    <input
                        type="checkbox"
                        checked={isAllSelected}
                        onChange={toggleSelectAll}
                    />
                    (Select All)
                </label>
            </div>
            <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                {visibleOptions.length === 0 && (
                    <div style={{ color: '#888', padding: '4px' }}>
                        No matches
                    </div>
                )}
                {visibleOptions.map((option) => (
                    <label key={String(option)} style={{ display: 'block' }}>
                        <input
                            type="checkbox"
                            checked={filterState.get(option)?.selected ?? false}
                            onChange={() => toggleOption(option)}
                        />
                        {String(option === null ? "(Blanks)" : option)}
                    </label>
                ))}
            </div>
        </div>
    );
});

export default SetFilter;