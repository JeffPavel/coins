import { useState, useEffect } from 'react';
import { Remote } from '../api/Remote';

const Item = (props) => {

	const [item, setItem] = useState(null);
		
	useEffect(() => {
		async function fetchData() {
			console.log(`Getting item ${props.itemId}`);
			const c = await Remote.getItems(props.itemId);
			console.log(c);
			setItem(c);
		}
		fetchData();
	}, []);
	
	let className = "item";
	if (props.item) {
		if (props.item.quantity === "0") {
			className += " strikethrough";
		} else if (props.item.quantity < 100) {
			className += " runningOut";
		}
	}
	return (
		<>
			{!props.item && <span> No item selected </span>}
				
			{props.display === 'tablerow' &&
				<tr className={className}>
					<td className="marginright">{props.item.id}</td>
					<td className="marginright">{props.item.name}</td>
					<td>-{props.item.quantity}</td>
				</tr>}
			{props.display !== 'tablerow' &&
				<tr><td><div className="item">

				</div></td></tr>
			}
		</>
	);
};

export { Item };