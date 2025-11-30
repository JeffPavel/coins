import { Form, Button, Row, FormGroup, FormControl, FormLabel, Alert, Col } from 'react-bootstrap';
import { Remote } from '../api/Remote';
import { toastService } from './utils/ToastService';
import 'react-toastify/dist/ReactToastify.css';

const handleUpdateInventory = async (event, orderId, items, fetchOrders) => {
	event.preventDefault();
	items.map(async i => 	{
		console.log(`Updating inventory for item ${i.id} with quantity ${i.quantity_purchased}`);
		const response = await Remote.updateInventory(i.id,i.quantity_purchased);
        const cleanText = response.replace(/[\n\r\t]/g, '');
        toastService.success(JSON.parse(cleanText).message);
	});
	await Remote.updateOrderAsInventoryTaken(orderId);
	await fetchOrders();
}

//only allow update inventory if every item in the order has a corresponding entry in the
//item_listings table which ties the order to the inventory
const hasItemIds = (items) => {
	const hasItemIds =  items.every(item => item.hasOwnProperty('item_id') && item.item_id);
	return hasItemIds;
}

export const Order = (props) => {
	const countryClass = props.data.country.match(/.*United States.*/) ? 'us' : 'nonUs';
	const ebayorder = props.data.ebayorder;
	const cost = (ebayorder.totals.cost * 100) / 100;
	const net = Math.round((props.data.total - ebayorder.totals.ebay_fvf - cost - ebayorder.shipfee)*100)/100;
	let itemNameClassName = "itemName"; 
	if (props.data.status === 'Cancelled') {
		itemNameClassName = itemNameClassName + " strikethrough";
	}
	let idClassName = "orderId"; 
	if (props.data.status === 'Cancelled') {
		idClassName = idClassName + " strikethrough";
	}
	return (
		<tr className="inlineOrder bordergray">
			<td className={idClassName}>{props.data.id}</td>
			<td>
				<div className="customerName">
					{props.data.fn} {props.data.ln}
				</div> <div className="auc">{props.data.auctionuserid}</div>
			</td>
			<td className={countryClass}> {props.data.state && `${props.data.state},`} {props.data.country}</td>
			<td className="pDate">{props.data.date}</td>
			<td> {!props.data.shipped && <span className="needsshipping">!</span>} 
			     {props.data.shipped && <span className="shipped">Shipped</span>}
			</td>
			<td> {props.data.ebayorder.items.map(i => (
				<div key={i.id}>
				<div > <span className={itemNameClassName}>{i.title} </span> <span className="itemQuantity"> {i.quantity_purchased} </span> </div>
				<div> <span className="ebayId"> {i.id} </span>
				      <span className="total">{net} </span> 
				      <span className="costComp">{props.data.total}  </span>-
                      <span className="costComp">{ebayorder.totals.ebay_fvf}</span>-
                      <span className="costComp">{cost}</span>-
                      <span className="costComp">{props.data.ebayorder.shipfee}</span></div>
				</div>
			))} </td>
			{props.data.inv === "0" && <td> 
			<Form onSubmit={(event => handleUpdateInventory(event, props.data.id, props.data.ebayorder.items, props.fetchOrders))}> 
			   { hasItemIds(props.data.ebayorder.items) &&
				<Button className="addButton mb-2" type="submit"> Update Inventory </Button>  
			   }
               { !hasItemIds(props.data.ebayorder.items) &&
				<Button className="addButton mb-2" type="submit"> Add listing to inv </Button>  
			   }
				</Form> </td> }
		</tr>
	);
};
