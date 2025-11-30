import React, { useState, useCallback } from 'react';

const ExpandableArrayRenderer = (props) => {
	const { value, node, api, column } = props;
    // 1. Initialize local React state from our custom node property
    // We use '__customExpanded' to avoid colliding with AG Grid internal 'expanded'
    const [isExpanded, setIsExpanded] = useState(!!node.__customExpanded);

    const onToggle = useCallback((e) => {
        e.stopPropagation(); // Prevent row selection

        const newExpandedState = !isExpanded;

        // 2. Update React State (triggers local re-render of this cell)
        setIsExpanded(newExpandedState);

        // 3. Sync State to Node (so the Grid knows about it outside this component)
        node.__customExpanded = newExpandedState;

        // 4. Force the grid to re-calculate heights. 
        // resetRowHeights() is often more aggressive/reliable than onRowHeightChanged()
        api.resetRowHeights();
        setTimeout(() => {
            api.autoSizeColumns([column.getColId()]);
        }, 0);

        // Optional: If you have rendering issues, you can force a redraw of just this row
        // api.redrawRows({ rowNodes: [node] }); 
    }, [isExpanded, node, api]);

    if (!isExpanded) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', height: '100%' }}>
			{ value?.length > 0 &&
               <> <button onClick={onToggle} style={{ cursor: 'pointer', marginRight: '8px' }}>
                    🔽 Show {value?.length || 0}
                </button>
                 <span>{value && value[0] ? value[0].name : ''}</span>
</>
}
            </div>
        );
    }

    return (
        <div style={{ padding: '10px 0' }}>
             <button onClick={onToggle} style={{ cursor: 'pointer', marginBottom: '5px' }}>
                🔼 Collapse
            </button>
            {/* Your mini-grid or table here */}
            <table style={{ width: '100%', background: '#f5f5f5', fontSize: '13px' }}>
                <tbody>
                    {value.map((item, idx) => (
                        <tr key={idx}><td>{item.title}</td></tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};
export default ExpandableArrayRenderer;