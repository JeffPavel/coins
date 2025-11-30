import React, { useState, useEffect } from 'react';
import { Remote } from '../api/Remote';
import { Form, Button, Row, FormGroup, FormControl, FormLabel, Alert, Col } from 'react-bootstrap';
import { Order } from './Order';

export const Orders = () => {
	const [transactions, setTransactions] = useState([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);
	const today = new Date();
	const monthAgo = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate());
	const [endDate, setEndDate] = useState(`${today.toISOString().substr(0, 10)}`);
	const [startDate, setStartDate] = useState(`${monthAgo.toISOString().substr(0, 10)}`);

	const fetchOrders = async () => {
		setLoading(true);
		setError(null);
		try {
			const data = await Remote.getOrders(startDate, endDate);
			console.log(data);
			setTransactions(data);
		} catch (error) {
			setError('Failed to fetch orders.');
			console.log(error);
		} finally {
			setLoading(false);
		}
	};

	/*	useEffect(() => {
			fetchOrders();
		}, []);
	*/
	const handleSubmit = async (event) => {
		event.preventDefault();
		await fetchOrders();
	}

	const validateForm = () => {
		return (startDate && endDate && (startDate < endDate));
	}


	return (
		<div>
			<div className="add">
				<Form onSubmit={handleSubmit}>
					<Row className="pt-2 mr-2 pl-2">
						<Col>
							<FormLabel htmlFor="startDate">Start date: </FormLabel>
						</Col>
						<Col>
							<Form.Control
								type="date"
								name="startDate"
								placeholder="DateRange"
								value={startDate}
								onChange={(e) => setStartDate(e.target.value)}
							/>
						</Col>
						<Col>
							<FormLabel>End date: </FormLabel>
						</Col>
						<Col>
							<Form.Control className="mb-2"
								type="date"
								name="endDate"
								placeholder="DateRange"
								value={endDate}
								onChange={(e) => setEndDate(e.target.value)}
							/>
						</Col>
						<Col>
							<Form.Group>
								<Button className="addButton mb-2" disabled={!validateForm()} type="submit"> Submit </Button>
							</Form.Group>
						</Col>
					</Row>
				</Form>
			</div>
			<h1>Recent orders</h1>
			{loading && <p>Loading...</p>}
			{error && <p style={{ color: 'red' }}>{error}</p>}
			<span> From {startDate} to {endDate} </span>
			<table className="orders"><tbody>
				{transactions && transactions.length > 0 ? (
					transactions.map((transaction) => (
						<Order key={transaction.id} data={transaction} fetchOrders={fetchOrders} />
					))
				) : (
					!loading && !error && <tr><td>No transactions found.</td></tr>
				)}
			</tbody></table>
		</div>
	);
};
