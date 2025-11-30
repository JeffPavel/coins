import React, { useState } from 'react';
import { getSellerTransactions } from '../api/EbayAPI';

export const EbayItems = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchTransactions = async () => {
    setLoading(true);
    setError(null);
    try {
      const startTime = '2024-12-01T00:00:00.000Z';
      const endTime = '2024-12-31T23:59:59.999Z'; // Adjust the date range as needed
      const data = await getSellerTransactions(startTime, endTime);
      setTransactions(data);
    } catch (error) {
      setError('Failed to fetch transactions.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>Seller Transactions</h1>
      <button onClick={fetchTransactions}>Fetch Transactions</button>
      {loading && <p>Loading...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <ul>
        {transactions.length > 0 ? (
          transactions.map((transaction) => (
            <li key={transaction.orderId}>
              {transaction.buyer.username}: {transaction.total.price} {transaction.total.currency}
            </li>
          ))
        ) : (
          !loading && !error && <p>No transactions found.</p>
        )}
      </ul>
    </div>
  );
};
