import axios from 'axios';

const config = {
	headers: {
		'Content-Type': 'application/x-www-form-urlencoded'
	}
};
const url = import.meta.env.VITE_API_URI;

export class Remote {

	static async getCategories() {
		const response = await axios.post(`${url}/internal/api/cats.php`, '', config);
		return response.data;
	}

	static async addItem(name, source, quantity, cat, supplierId) {
		const response = await axios.post(`${url}/internal/api/additem.php`, `catId=${cat}&name=${name}&source=${source}&quantity=${quantity}&supplierId=${supplierId}`, config);
		return response.data;
	}

	static async updateInventory(itemId, quantity) {
		const response = await axios.post(`${url}/internal/api/updateinventory.php`, `itemId=${itemId}&quantity=${quantity}`, config);
		return response.data;
	}

	static async updateInventoryManual(itemId, quantity) {
		const response = await axios.post(`${url}/internal/api/updateiteminventory.php`, `itemId=${itemId}&quantity=${quantity}`, config);
		return response.data;
	}

	static async updateOrderAsInventoryTaken(orderId) {
		const response = await axios.post(`${url}/internal/api/updateorder.php`, `orderId=${orderId}&inv=1`, config);
		return response.data;
	}

	static async addCategory(name, cat) {
		const response = await axios.post(`${url}/internal/api/addcat.php`, `catId=${cat}&name=${name}`, config);
		return response.data;
	}

	static async getItems(id) {
		const rStr = id ? `id=${id}` : '';
		const response = await axios.post(`${url}/internal/api/getitems.php`, rStr, config);
		return response.data;
	}

	static async getOrders(start, end) {
		const qStr = `start=${start}&end=${end}`
		const response = await axios.post(`${url}/internal/api/getorders.php`, qStr, config);
		return response.data;
	}


}
