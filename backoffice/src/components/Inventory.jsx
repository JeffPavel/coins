import { useState } from 'react';
import { Item } from './Item';
import { useTabContext } from './utils/TabContext'

const Inventory = (props) => {
	const [isExpanded, setIsExpanded] = useState(true);

	const toggleExpand = () => {
		setIsExpanded(!isExpanded);
	};
	const getClassName = (level) => {
		return `inventory${level}`;
	};
	
	return (
		<div>
			<div className={getClassName(props.level)} onClick={toggleExpand} >
				{props.node.name} {(props.node.children.length > 0 || props.node.items.length > 0) && 
				(isExpanded ? <span className="toggle"> [-] </span> : <span className="toggle"> [+] </span>)}
			</div>
			{isExpanded && props.node.children.length > 0 && (
				<ul>
					{props.node.children.map(child => (
						<Inventory key={child.id} node={child} level={props.level + 1}/>
					))}
				</ul>
			)}
            {isExpanded && props.node.items.length > 0 && (
				<table border = "1"><tbody>
				    <tr className="inventory_table_header">
                        <td> Id </td> <td > Name </td><td> Quantity </td> </tr>
					{props.node.items.map(child => (
						<Item item={child} key={child.id} display="tablerow" />
					))}
				</tbody></table>
			)}

		</div>
	);

};

export { Inventory };