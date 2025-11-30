import './App.css';
import Tab from './components/Tab';
import Tabs from './components/Tabs';
import { Categories } from './components/Categories';
import { InventoryContainer } from './components/InventoryContainer';
import { AddItem } from './components/AddItem';
import { Item } from './components/Item';
import { Remote } from './api/Remote';
import { EbayItems } from './components/EbayItems';
import { Orders } from './components/Orders';
import { ToastContainer, toast } from 'react-toastify';
import { useState, useEffect } from 'react';
import 'react-toastify/dist/ReactToastify.css';
import { initializeToastService } from "./components/utils/ToastService";


function App() {
	const [cats, setCats] = useState([]);
	const [currentItemId, setCurrentItemId] = useState(null);
	const [activeTab, setActiveTab] = useState(0);

	const handleItemSelect = (itemId) => {
		setCurrentItemId(itemId);
	};

	function buildTree(categories) {
		const tree = [];
		const map = {};
		// Initialize the map with categories and an empty children array
		categories.forEach(category => {
			map[category.id] = { ...category, children: [] };
		});
		console.log(map);
		// Build the tree structure
		categories.forEach(category => {
			if (category.parentId === null) {
				tree.push(map[category.id]);
			} else {
				if (map[category.parentId]) {
					map[category.parentId].children.push(map[category.id]);
				}
			}
		});
		console.log(tree);
		return tree;
	}
	useEffect(() => {
        initializeToastService(toast);
		async function fetchData() {
			console.log('Getting categories...');
			const c = await Remote.getItems();
			setCats(buildTree(c));
		}
		fetchData();
	}, []);
    window.TEST_TOAST_SUCCESS = toast.success;
	return (
		<>
			<ToastContainer position="top-center" autoClose={5000} />
			
			<div className="App">
				<h1>Best World Coins Internal</h1>

				<Tabs activeTab={activeTab} setActiveTab={setActiveTab}>
					<Tab label="Inventory">
						<h2>Inventory</h2>
						<InventoryContainer onItemSelect={handleItemSelect} data={cats} activeTab={activeTab} setActiveTab={setActiveTab} />
					</Tab>
					<Tab label="Add/Edit Item">
						<AddItem categories={cats} />
					</Tab>
					<Tab label="Categories">
						<h2>Categories</h2>
						<Categories categories={cats} />
					</Tab>
					<Tab label="Item">
						<Item itemId={currentItemId} />
					</Tab>
					<Tab label="Ebay">
						<EbayItems />
					</Tab>
					<Tab label="Orders">
						<Orders />
					</Tab>

				</Tabs>
			</div>
		</>
	);
}

export default App;
