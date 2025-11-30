import { Form, Button, FormGroup, FormControl, FormLabel, Alert, Col } from 'react-bootstrap';
import { Remote } from '../api/Remote';
import { useState, useEffect } from 'react';


const AddCategory = (props) => {
	const [name, setName] = useState([]);
	const [parentCatId, setParentCatId] = useState(null);
	const [status, setStatus] = useState(null);
	const [isExpanded, setIsExpanded] = useState(false);

	const cats = [];
	const catToArray = (cat, res, name) => {
		if (cat.children && cat.children.length > 0) {
			cat.children.forEach(c => catToArray(c, res, `${name} > ${c.name}`))
		} 
		res.push({ id: cat.id, name: name });
	}

	if (props.categories) {
		props.categories.map(cat => {
			catToArray(cat, cats, cat.name);
		})
	}

	const handleSubmit = async (event) => {
		event.preventDefault();
		const result = await Remote.addCategory(name, parentCatId);
		if (result === 'SUCCESS') {
			setStatus('Success');
		} else {
			setStatus(result);
		}
	}

	const handleChange = async (event) => {
		console.log(event.target.id);
		if (event.target.id === 'name') {
			setName(event.target.value);
		}
		if (event.target.id === 'category') {
			setParentCatId(event.target.value);
		}
	}

	const validateForm = () => {
		return !!(name && parentCatId);
	}
	const toggleExpand = () => {
		setIsExpanded(!isExpanded);
	};
	return (
		<div> <h2 onClick={toggleExpand}> Add a Category {isExpanded ? '[-]' : '[+]'} </h2>
			{isExpanded && <div className="add">
				{status === 'Success' && <Alert variant="success"> Category Added Succesfully </Alert>}
				{status !== 'Success' && status !== null && <Alert variant="danger"> {status} </Alert>}
				<Form onSubmit={handleSubmit}>
					<FormGroup controlId="name" className="mb-2">
						<FormLabel>Category Name: </FormLabel>
						<FormControl required autoFocus type="text" value={props.name} onChange={handleChange} />
					</FormGroup>
					<FormGroup controlId="category" className="mb-2">
						<FormLabel>Parent Category: </FormLabel>
						<FormControl as="select" onChange={handleChange} defaultValue="1">
							{cats.map(cat => <option key={cat.id} value={cat.id}> {cat.name} </option>)

							}
						</FormControl>
					</FormGroup>
					<Form.Group>
						<Button className="addButton mb-2" disabled={!validateForm()} type="submit"> Submit </Button>
					</Form.Group>
				</Form>
			</div> }
			{!isExpanded && <div> &nbsp; </div> }
		</div>
	);
}

export { AddCategory };