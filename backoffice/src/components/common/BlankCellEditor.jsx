import { useState, forwardRef, useRef, useEffect, useImperativeHandle } from 'react';

const BlankCellEditor = forwardRef((props, ref) => {
    // Start with an empty string, IGNORING props.value
    const [value, setValue] = useState(''); 
    const refInput = useRef(null);

    useEffect(() => {
        // Focus the input when the editor starts
        refInput.current.focus();
    }, []);

    // Expose necessary methods to AG-Grid
    useImperativeHandle(ref, () => {
        return {
            // This is called by the grid to get the final value
            getValue: () => {
                // Return the LIVE value directly from the DOM element
                // This completely avoids any stale state issues.
                return refInput.current.value;
            },
            // (Optional) Called by the grid if the edit is cancelled
            isCancelAfterEnd: () => {
                // Return true if you want to cancel the edit and discard the value
                return false; 
            }
        };
    });

    return (
        <input
            ref={refInput}
            value={value} 
            onChange={event => setValue(event.target.value)}
        />
    );
});

export default BlankCellEditor;