import { Form, Button, FormGroup, FormControl, FormLabel, Alert, Col } from 'react-bootstrap';
import { Remote } from '../api/Remote';
import { useState, useEffect } from 'react';


const AddItem = (props) => {
	const [name, setName] = useState([]);
	const [catId, setCatId] = useState(null);
	const [quantity, setQuantity] = useState(0);
	const [source, setSource] = useState(0);
	const [supplierId, setSupplierId] = useState(0);
	const [status, setStatus] = useState(null);

	const cats = [];
	const catToArray = (cat, res, name) => {
		if (cat.children && cat.children.length > 0) {
			cat.children.forEach(c => catToArray(c, res, `${name} > ${c.name}`))
		} else {
			res.push({ id: cat.id, name: name });
		}
	}

	if (props.categories) {
		props.categories.map(cat => {
			catToArray(cat, cats, cat.name);
		})
	}
	const handleSubmit = async (event) => {
		event.preventDefault();
		const result = await Remote.addItem(name, source, quantity, catId, supplierId);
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
			setCatId(event.target.value);
		}
		if (event.target.id === 'quantity') {
			setQuantity(event.target.value);
		}
		if (event.target.id === 'source') {
			setSource(event.target.value);
		}
		if (event.target.id === 'supplierId') {
			setSupplierId(event.target.value);
		}
	}

	const validateForm = () => {
		return !!(name && catId && quantity && source && supplierId);
	}

	return (
		<div className="add">
			{status === 'Success' && <Alert variant="success"> Item Added Succesfully </Alert>}
			{status !== 'Success' && status !==null && <Alert variant="danger"> {status} </Alert>}
			<Form onSubmit={handleSubmit}>
				<FormGroup controlId="name" className="mb-2">
					<FormLabel>Item Name: </FormLabel>
					<FormControl required autoFocus type="text" value={props.name} onChange={handleChange} />
				</FormGroup>
				<FormGroup controlId="category" className="mb-2">
					<FormLabel>Category: </FormLabel>
					<FormControl as="select" onChange={handleChange} defaultValue="1">
						{cats.map(cat => <option key={cat.id} value={cat.id}> {cat.name} </option>)

						}
					</FormControl>
				</FormGroup>
				<FormGroup controlId="quantity" className="mb-2">
					<FormLabel>Quantity: </FormLabel>
					<FormControl value={props.quantity} onChange={handleChange} type="text" />
				</FormGroup>

				<FormGroup controlId="source" className="mb-2">
					<FormLabel>Source: </FormLabel>
					<FormControl value={props.source} onChange={handleChange} type="text" />
				</FormGroup>
				<FormGroup controlId="supplierId" className="mb-2">
					<FormLabel>Source Item Id: </FormLabel>
					<FormControl value={props.supplierId} onChange={handleChange} type="text" />
				</FormGroup>
				<Form.Group>
					<Button className="addButton mb-2" disabled={!validateForm()} type="submit"> Submit </Button>
				</Form.Group>
			</Form>
		</div>
	);

}

export { AddItem };