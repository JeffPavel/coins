import React, { useEffect, useState } from 'react';
import {
    ComposedChart,
    Line,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from 'recharts';
import { DollarSign, TrendingUp, Package } from 'lucide-react';
import {Remote} from "../api/Remote";

const FinancialDashboard = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [totals, setTotals] = useState({ gross: 0, net: 0, fees: 0, shipping: 0 });

    useEffect(() => {
        async function fetchData() {
            const jsonData = await Remote.getPnlData();
            const processedData = jsonData.map(order => {
                const gross = parseFloat(order.total) || 0;
                const fees = parseFloat(order.site_fee) || 0;
                const shipping = parseFloat(order.shipping_paid) || 0;

                // Calculate Net Profit on the fly since it's not in the JSON
                const net = gross - fees - shipping;

                return {
                    // Create a readable date label (e.g., "2025-11-26")
                    name: order.date ? order.date.substring(0, 10) : order.site_order_id,
                    fullDate: order.date, // Keep for tooltip if needed
                    orderId: order.site_order_id,

                    // Recharts keys (Must match the <Bar dataKey="..." /> props)
                    'Gross Sales': gross,
                    'eBay Fees': fees,
                    'Shipping': shipping,
                    'Net Profit': parseFloat(net.toFixed(2)) // Round to 2 decimals
                };
            });

            // --- 2. UPDATE STATE ---
            setData(processedData);

            // --- 3. CALCULATE TOTALS FOR CARDS ---
            const t = processedData.reduce((acc, curr) => ({
                gross: acc.gross + curr['Gross Sales'],
                net: acc.net + curr['Net Profit'],
                fees: acc.fees + curr['eBay Fees'],
                shipping: acc.shipping + curr['Shipping']
            }), { gross: 0, net: 0, fees: 0, shipping: 0 });

            setTotals(t);
        }// Point this to your actual PHP URL
        setLoading(true);
        fetchData();

        setLoading(false);
    }, []);

    if (loading) return <div className="p-10 text-center">Loading Financial Data...</div>;
    console.log(`Financial Data loaded: ${JSON.stringify(totals)}`);
    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <h1 className="text-2xl font-bold mb-6 text-gray-800">eBay Profit & Loss Dashboard</h1>

            {/* SUMMARY CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <SummaryCard
                    title="Total Revenue"
                    value={totals.gross}
                    icon={<DollarSign className="text-blue-500" />}
                    color="blue"
                />
                <SummaryCard
                    title="Net Profit"
                    value={totals.net}
                    icon={<TrendingUp className="text-green-500" />}
                    color="green"
                />
                <SummaryCard
                    title="eBay Fees"
                    value={totals.fees}
                    icon={<DollarSign className="text-red-500" />}
                    color="red"
                />
                <SummaryCard
                    title="Shipping Costs"
                    value={totals.shipping}
                    icon={<Package className="text-orange-500" />}
                    color="orange"
                />
            </div>

            {/* MAIN CHART */}
            <div className="bg-white p-6 rounded-lg shadow-md" style={{ height: '500px' }}>
                <h3 className="text-lg font-semibold mb-4">Revenue vs Expenses vs Profit</h3>
                <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={data} margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                        <CartesianGrid stroke="#f5f5f5" />
                        <XAxis dataKey="name" scale="band" />
                        <YAxis />
                        <Tooltip />
                        <Legend />

                        <Bar dataKey="Shipping" stackId="a" fill="#ffc658" name="Shipping" />
                        <Bar dataKey="eBay Fees" stackId="a" fill="#ff8042" name="Fees" />
                        <Bar dataKey="Gross Sales" barSize={20} fill="#413ea0" name="Gross Sales" />
                        <Line type="monotone" dataKey="Net Profit" stroke="#10b981" />

                    </ComposedChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

// Helper Component for Cards
const SummaryCard = ({ title, value, icon, color }) => (
    <div className={`bg-white p-4 rounded-lg shadow border-l-4 border-${color}-500 flex items-center justify-between`}>
        <div>
            <p className="text-gray-500 text-sm">{title}</p>
            <p className="text-2xl font-bold">${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
        </div>
        <div className={`p-3 bg-${color}-100 rounded-full`}>
            {icon}
        </div>
    </div>
);

export default FinancialDashboard;