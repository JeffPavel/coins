import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community';
import { AgGridReact } from 'ag-grid-react';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';
import '../css/grid.css';
import { useState, useMemo, useCallback } from 'react';
import SetFilter from './utils/SetFilter';
import ConfirmationDialog from './common/ConfirmationDialog';
import BlankCellEditor from './common/BlankCellEditor';
import ClickCellRenderer from './common/ClickCellRenderer';
import ExpandableArrayRenderer from './common/ExpandableArrayRenderer'
import { Remote } from '../api/Remote';


ModuleRegistry.registerModules([AllCommunityModule]);

const InventoryContainer = ({ data, onItemSelect, setActiveTab }) => {
	const [dialogState, setDialogState] = useState({
		isOpen: false,
		data: null,
		onConfirm: () => { },
		onCancel: () => { },
	});

	const onCellEditingStopped = useCallback(async (event) => {
		// Do nothing if the value hasn't changed
		console.log('--- onCellEditingStopped FIRED ---');
		console.log(`old=${event.oldValue} new=${event.newValue}`);
		if (event.newValue === event.oldValue) {
			return;
		}

		// This promise will be resolved when the user clicks a dialog button
		const userConfirmationPromise = new Promise(resolve => {
			setDialogState({
				isOpen: true,
				data: { oldValue: event.oldValue, newValue: event.newValue },
				onConfirm: () => resolve(true), // Resolve with 'true' for confirmation
				onCancel: () => resolve(false),  // Resolve with 'false' for cancellation
			});
		});

		console.log('--- After dialog promise ---');

		const userConfirmed = await userConfirmationPromise;

		// Close the dialog regardless of the choice
		setDialogState({ isOpen: false, data: null, onConfirm: () => { }, onCancel: () => { } });
		console.log('--- After set dialog state ---');

		if (userConfirmed) {
			// 4. On CONFIRM: Call the backend API
			console.log('User confirmed. Proceeding with API call.');
			try {
				await Remote.updateInventoryManual(event.data.id, event.newValue);
				// The grid already has the new value, so we don't need to do anything else.
				// You might want to show a success toast here.
			} catch (error) {
				console.error("API update failed:", error);
				// API call failed, so revert the value in the grid
				event.node.setDataValue(event.colDef.field, event.oldValue);
				// Show an error toast to the user
			}
		} else {
			// 5. On CANCEL: Restore the original value
			console.log('User cancelled. Reverting value.');
			event.node.setDataValue(event.colDef.field, event.oldValue);
		}
	}, []);

	const toFlatData = (mydata, path = [], res = []) => {
		for (const node of mydata) {
			path = [...path, node.name];
			if (node.items && node.items.length > 0) {
				node.items.forEach(item => {
					res.push({ ...item, categories: [...path] });
				});
			}
			if (node.children && node.children.length > 0) {
				toFlatData(node.children, path, res);
			}
			path.pop();
		};
		return res;
	}

	const onCellClicked = (event) => {
		if (event.column.colId === 'id') {
			console.log('Cell value:', event.value);
			console.log('Event', event); // Full row object
			onItemSelect(event.value);
			if (setActiveTab) {
				setActiveTab(3);
			} else {
				console.log('SetActiveTab method not found');
			}
		}
	};

	const components = useMemo(() => ({ // <-- NEW
		BlankCellEditor: BlankCellEditor,
	}), []);

	const flatData = data && toFlatData(data, [], []);
	const flatCatData = flatData.map(item => {
		for (let i = 0; i < item.categories.length; i++) {
			item["cat" + i] = item.categories[i];
		}
		return item;
	})
	console.log(flatCatData);
	const [rowData, setRowData] = useState(flatData);
	const colDefs = useMemo(() => [
		{
			field: "id",
			comparator: (valueA, valueB) => valueA - valueB,
			cellRendererFramework: ClickCellRenderer
		},
		{ field: "cat0", headerName: "Category", filter: SetFilter },
		{ field: "cat1" },
		{ field: "cat2" },
		{ field: "name", flex: 1, minWidth: 300 },
		{
			field: "quantity",
			editable: true,
			cellEditor: 'BlankCellEditor'
		},
		{
			field: "listings",
			headerName: 'Ebay listings',
			autoHeight: true,
			cellRenderer: ExpandableArrayRenderer
		}
	]);

	const gridOptions = {
		autoSizeStrategy: {
			type: 'fitCellContents',
		},
	}

	const onGridReady = useCallback((params) => {
		window.gridApi = params.api;
		window.columnApi = params.columnApi;
	}, []);

	const getRowHeight = useCallback((params) => {
		// Read the custom property we set in the renderer
		console.log(`getRowHeight: ${Object.keys(params.data)}`)
		if (params.node && params.node.__customExpanded) {
			// OPTION A: Return null to let autoHeight measure the new React content
			// return null; 

			// OPTION B (Preferred): Calculate exact height if known for smoother animation
			// Base height (headers/padding) + (rows * rowHeight)
			if (params.data.listings?.length > 0) {
				console.log(`New height: ${params.data.listings.length * 25 + 50}`);
				return 50 + (params.data.listings.length * 25);
			}
		}
		// Default collapsed height
		return 42;
	}, []);

	return (
		<>
			<div className="cats ag-theme-alpine">
				{data && <AgGridReact
					onGridReady={onGridReady}
					stopEditingWhenCellsLoseFocus={true}
					onCellEditingStopped={onCellEditingStopped}
					rowData={rowData}
					columnDefs={colDefs}
					onCellClicked={onCellClicked}
					components={components}
					gridOptions={gridOptions}
					getRowHeight={getRowHeight}
				/>}
			</div>
			<ConfirmationDialog
				open={dialogState.isOpen}
				data={dialogState.data}
				onConfirm={dialogState.onConfirm}
				onCancel={dialogState.onCancel}
			/>
		</>
	);
};

export { InventoryContainer };