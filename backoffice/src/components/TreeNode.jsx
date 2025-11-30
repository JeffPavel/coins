import { useState } from 'react';

const TreeNode = (props) => {
	const [isExpanded, setIsExpanded] = useState(true);

	const toggleExpand = () => {
		setIsExpanded(!isExpanded);
	};
	const getFontSize = (level) => {
		switch (level) {
			case 0:
				return '20px';
			case 1:
				return '18px';
			case 2:
				return '16px';
			default:
				return '14px';
		}
	};
	const getMargin = (level) => {
		return 5 + 20*level;
	}
	
	return (
		<li>
			<div onClick={toggleExpand} style={{ cursor: 'pointer', fontSize: getFontSize(props.level), marginLeft: getMargin(props.level) }}>
				{props.node.name} {props.node.children.length > 0 && (isExpanded ? '[-]' : '[+]')}
			</div>
			{isExpanded && props.node.children.length > 0 && (
				<ul>
					{props.node.children.map(child => (
						<TreeNode key={child.id} node={child} level={props.level + 1}/>
					))}
				</ul>
			)}
		</li>
	);

};

export { TreeNode };