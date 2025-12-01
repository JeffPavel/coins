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

// Replace with your actual import
import { Remote } from '../api/Remote';

const FinancialDashboard = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [totals, setTotals] = useState({ gross: 0, net: 0, fees: 0, shipping: 0 });
    useEffect(() => {
        async function fetchData() {
            try {
                const response = await Remote.getPnlData();
                const rawOrders = Array.isArray(response) ? response : (response.data || []);

                // --- STEP 1: GROUP BY DATE ---
                const groupedByDate = rawOrders.reduce((acc, order) => {
                    // Extract the date string "YYYY-MM-DD"
                    const dateKey = order.date ? order.date.substring(0, 10) : 'Unknown';

                    // Initialize the day object if it doesn't exist
                    if (!acc[dateKey]) {
                        acc[dateKey] = {
                            dateKey: dateKey,                  // "2025-11-26" (Used for sorting)
                            dateLabel: dateKey.substring(5),   // "11-26" (Used for X-Axis display)
                            gross: 0,
                            fees: 0,
                            shipping: 0,
                            net: 0,
                            count: 0
                        };
                    }

                    // Parse values
                    const gross = parseFloat(order.total || 0);
                    const fees = parseFloat(order.site_fee || 0);
                    const shipping = parseFloat(order.shipping_paid || 0);
                    const net = gross - fees - shipping;

                    // Accumulate totals for this day
                    acc[dateKey].gross += gross;
                    acc[dateKey].fees += fees;
                    acc[dateKey].shipping += shipping;
                    acc[dateKey].net += net;
                    acc[dateKey].count += 1;

                    return acc;
                }, {});

                // --- STEP 2: FORMAT & SORT ---
                const processedData = Object.values(groupedByDate)
                    .sort((a, b) => a.dateKey.localeCompare(b.dateKey)) // Ensure chronological order
                    .map(day => ({
                        ...day,
                        // Round everything to 2 decimal places for clean display
                        gross: parseFloat(day.gross.toFixed(2)),
                        fees: parseFloat(day.fees.toFixed(2)),
                        shipping: parseFloat(day.shipping.toFixed(2)),
                        net: parseFloat(day.net.toFixed(2))
                    }));

                setData(processedData);

                // --- STEP 3: CALCULATE TOTALS ---
                const t = processedData.reduce((acc, curr) => ({
                    gross: acc.gross + curr.gross,
                    net: acc.net + curr.net,
                    fees: acc.fees + curr.fees,
                    shipping: acc.shipping + curr.shipping
                }), { gross: 0, net: 0, fees: 0, shipping: 0 });

                setTotals(t);
            } catch (err) {
                console.error("Error fetching data:", err);
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, []);
    /*
    useEffect(() => {
        async function fetchData() {
            try {
                const rawOrders = await Remote.getPnlData();

                // Data Transformation
                const processedData = rawOrders.map(order => {
                    const gross = parseFloat(order.total) || 0;
                    const fees = parseFloat(order.site_fee) || 0;
                    const shipping = parseFloat(order.shipping_paid) || 0;
                    const net = gross - fees - shipping;

                    return {
                        uniqueKey: `${order.site_order_id || order.id}`,
                        dateLabel: order.date ? order.date.substring(5, 10) : order.id,
                        fullDate: order.date,
                        gross: gross,
                        fees: fees,
                        shipping: shipping,
                        net: parseFloat(net.toFixed(2)),
                    };
                });

                setData(processedData);

                // Calculate Totals
                const t = processedData.reduce((acc, curr) => ({
                    gross: acc.gross + curr.gross,
                    net: acc.net + curr.net,
                    fees: acc.fees + curr.fees,
                    shipping: acc.shipping + curr.shipping
                }), { gross: 0, net: 0, fees: 0, shipping: 0 });

                setTotals(t);
            } catch (err) {
                console.error("Error fetching data:", err);
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, []);
*/
    if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}>Loading...</div>;

    // --- STYLES ---
    const containerStyle = {
        padding: '24px',
        backgroundColor: '#f9fafb', // Light gray background
        minHeight: '100vh',
        fontFamily: 'sans-serif'
    };

    const headerStyle = {
        fontSize: '24px',
        fontWeight: 'bold',
        marginBottom: '24px',
        color: '#1f2937'
    };

    const gridStyle = {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', // Responsive Grid
        gap: '16px',
        marginBottom: '32px'
    };

    const chartCardStyle = {
        backgroundColor: 'white',
        padding: '24px',
        borderRadius: '8px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        height: '500px', // <--- CRITICAL: Fixed height for chart visibility
        width: '99%',
        display: 'block'
    };

    return (
        <div style={containerStyle}>
            <h1 style={headerStyle}>Financial Dashboard</h1>

            {/* SUMMARY CARDS GRID */}
            <div style={gridStyle}>
                <SummaryCard
                    title="Revenue"
                    value={totals.gross}
                    icon={<DollarSign color="#3b82f6" />}
                    borderColor="#3b82f6"
                    bgColor="#eff6ff"
                />
                <SummaryCard
                    title="Net Profit"
                    value={totals.net}
                    icon={<TrendingUp color="#10b981" />}
                    borderColor="#10b981"
                    bgColor="#ecfdf5"
                />
                <SummaryCard
                    title="Fees"
                    value={totals.fees}
                    icon={<DollarSign color="#ef4444" />}
                    borderColor="#ef4444"
                    bgColor="#fef2f2"
                />
                <SummaryCard
                    title="Shipping"
                    value={totals.shipping}
                    icon={<Package color="#f97316" />}
                    borderColor="#f97316"
                    bgColor="#fff7ed"
                />
            </div>

            {/* CHART SECTION */}
            <div style={{ background: '#333', color: '#fff', padding: '10px', marginBottom: '20px', fontSize: '12px', overflow: 'auto' }}>
                <strong>DEBUG DATA CHECK:</strong>
                <pre>{JSON.stringify(data[0], null, 2)}</pre>
            </div>
            <div style={chartCardStyle}>
                <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>Profit/Loss Analysis</h3>

                {/* REMOVED ResponsiveContainer to fix the 0-width bug */}

                <ComposedChart
                    width={800}
                    height={400}
                    data={data}
                    margin={{ top: 20, right: 30, bottom: 20, left: 20 }}
                    style={{ margin: '0 auto' }}
                >
                    <CartesianGrid strokeDasharray="3 3" stroke="#ccc" vertical={false} />

                    <XAxis
                        dataKey="dateLabel"
                        scale="band"
                        stroke="#000"
                        tick={{ fill: '#000' }}
                        minTickGap={10} // Prevents labels from overlapping if you have many days
                    />

                    <YAxis
                        stroke="#000"
                        tick={{ fill: '#000' }}
                        tickFormatter={(value) => `$${value}`}
                    />

                    <Tooltip
                        labelFormatter={(label, payload) => {
                            // Show the full date in the tooltip header instead of the ID
                            if (payload && payload.length > 0 && payload[0].payload) {
                                return payload[0].payload.dateLabel;
                            }
                            return label;
                        }}
                        formatter={(value) => [`$${value}`, '']}
                        contentStyle={{ backgroundColor: '#fff', border: '1px solid #ccc', color: '#000' }}
                    />

                    <Legend />

                    {/* Bars should now appear because every X-position is unique */}
                    <Bar dataKey="gross" name="Revenue" fill="#413ea0" barSize={20} />
                    <Bar dataKey="shipping" name="Shipping" fill="#ffc658" barSize={20} />
                    <Bar dataKey="fees" name="Fees" fill="#ff8042" barSize={20} />

                    <Line
                        type="monotone"
                        dataKey="net"
                        name="Net Profit"
                        stroke="#10b981"
                        strokeWidth={3}
                        dot={{ r: 4 }}
                    />
                </ComposedChart>

            </div>
        </div>
    );
};

// Helper Component for Cards with Inline Styles
const SummaryCard = ({ title, value, icon, borderColor, bgColor }) => {
    const cardStyle = {
        backgroundColor: 'white',
        padding: '16px',
        borderRadius: '8px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        borderLeft: `4px solid ${borderColor}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
    };

    const iconContainerStyle = {
        padding: '12px',
        borderRadius: '50%',
        backgroundColor: bgColor,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
    };

    return (
        <div style={cardStyle}>
            <div>
                <p style={{ color: '#6b7280', fontSize: '14px', margin: 0 }}>{title}</p>
                <p style={{ fontSize: '24px', fontWeight: 'bold', margin: '4px 0 0 0' }}>
                    ${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
            </div>
            <div style={iconContainerStyle}>
                {icon}
            </div>
        </div>
    );
};

export default FinancialDashboard;