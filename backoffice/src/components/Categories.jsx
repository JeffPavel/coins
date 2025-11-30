import { Tree } from './Tree';
import { AddCategory } from './AddCategory';

function Categories(props) {

	return (<div className="add">
		{ props.categories && <Tree data={props.categories} />
		}
		{ props.categories && <AddCategory categories={props.categories} />
		}
	</div>
	);
}

export { Categories };