import { TreeNode } from './TreeNode';

const Tree = ({ data }) => {
	return (
		<div className="cats">
			<ul>
				{Object.values(data).map(node => (
					<TreeNode key={node.id} node={node} level={0} />
				))}
			</ul>
		</div>
	);
};

export { Tree };