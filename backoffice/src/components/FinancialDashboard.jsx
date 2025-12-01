import React, { useEffect, useState, useMemo } from 'react';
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
import { DollarSign, TrendingUp, Package, Calendar } from 'lucide-react';

// Replace with your actual import
import { Remote } from '../api/Remote';

const FinancialDashboard = () => {
    const [rawOrders, setRawOrders] = useState([]); // Store raw API data here
    const [chartData, setChartData] = useState([]); // Store the aggregated data for the chart
    const [viewMode, setViewMode] = useState('day'); // 'day' or 'month'
    const [loading, setLoading] = useState(true);
    const [totals, setTotals] = useState({ gross: 0, net: 0, fees: 0, shipping: 0 });

    // 1. FETCH DATA ONCE
    useEffect(() => {
        async function fetchData() {
            try {
                const response = await Remote.getPnlData();
                const orders = Array.isArray(response) ? response : (response.data || []);

                setRawOrders(orders);

                // Initial Aggregation (Default to Day)
                const processed = aggregateData(orders, 'day');
                setChartData(processed);
                calculateTotals(processed);

            } catch (err) {
                console.error("Error fetching data:", err);
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, []);

    // 2. HANDLE VIEW CHANGE
    const handleViewChange = (mode) => {
        setViewMode(mode);
        const processed = aggregateData(rawOrders, mode);
        setChartData(processed);
        // Note: Totals usually stay the same regardless of grouping, but good to ensure consistency
        calculateTotals(processed);
    };

    // 3. AGGREGATION LOGIC
    const aggregateData = (orders, mode) => {
        const grouped = orders.reduce((acc, order) => {
            // Safety check for date
            const dateStr = order.date || '';

            let groupKey;
            let displayLabel;

            if (mode === 'month') {
                // Key: "2025-11"
                groupKey = dateStr.substring(0, 7);

                // Label: "Nov '25"
                // Simple parsing to avoid timezone issues with 'new Date()'
                const [year, month] = groupKey.split('-');
                const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
                displayLabel = `${monthNames[parseInt(month) - 1]} '${year.substring(2)}`;
            } else {
                // Key: "2025-11-26"
                groupKey = dateStr.substring(0, 10);
                // Label: "11-26"
                displayLabel = groupKey.substring(5);
            }

            // If key is invalid (e.g. missing date), skip or group into 'Unknown'
            if (!groupKey || groupKey.length < 7) return acc;

            if (!acc[groupKey]) {
                acc[groupKey] = {
                    sortKey: groupKey,
                    dateLabel: displayLabel,
                    gross: 0,
                    fees: 0,
                    shipping: 0,
                    net: 0,
                    count: 0
                };
            }

            const gross = parseFloat(order.total || order.Total || 0);
            const fees = parseFloat(order.site_fee || order.siteFee || 0);
            const shipping = parseFloat(order.shipping_paid || order.shippingPaid || 0);
            const net = gross - fees - shipping;

            acc[groupKey].gross += gross;
            acc[groupKey].fees += fees;
            acc[groupKey].shipping += shipping;
            acc[groupKey].net += net;
            acc[groupKey].count += 1;

            return acc;
        }, {});

        // Convert to Array and Sort Chronologically
        return Object.values(grouped)
            .sort((a, b) => a.sortKey.localeCompare(b.sortKey))
            .map(item => ({
                ...item,
                gross: parseFloat(item.gross.toFixed(2)),
                fees: parseFloat(item.fees.toFixed(2)),
                shipping: parseFloat(item.shipping.toFixed(2)),
                net: parseFloat(item.net.toFixed(2))
            }));
    };

    const calculateTotals = (data) => {
        const t = data.reduce((acc, curr) => ({
            gross: acc.gross + curr.gross,
            net: acc.net + curr.net,
            fees: acc.fees + curr.fees,
            shipping: acc.shipping + curr.shipping
        }), { gross: 0, net: 0, fees: 0, shipping: 0 });
        setTotals(t);
    };

    if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}>Loading...</div>;

    // --- STYLES ---
    const containerStyle = { padding: '24px', backgroundColor: '#f9fafb', minHeight: '100vh', fontFamily: 'sans-serif' };
    const headerRowStyle = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' };
    const headerStyle = { fontSize: '24px', fontWeight: 'bold', color: '#1f2937', margin: 0 };
    const buttonGroupStyle = { display: 'flex', gap: '8px', backgroundColor: '#e5e7eb', padding: '4px', borderRadius: '8px' };

    const getButtonStyle = (mode) => ({
        padding: '6px 16px',
        borderRadius: '6px',
        border: 'none',
        cursor: 'pointer',
        fontWeight: '600',
        backgroundColor: viewMode === mode ? 'white' : 'transparent',
        color: viewMode === mode ? '#1f2937' : '#6b7280',
        boxShadow: viewMode === mode ? '0 1px 2px rgba(0,0,0,0.1)' : 'none',
        transition: 'all 0.2s'
    });

    return (
        <div style={containerStyle}>
            <div style={headerRowStyle}>
                <h1 style={headerStyle}>Financial Dashboard</h1>

                {/* VIEW TOGGLE BUTTONS */}
                <div style={buttonGroupStyle}>
                    <button style={getButtonStyle('day')} onClick={() => handleViewChange('day')}>
                        Daily
                    </button>
                    <button style={getButtonStyle('month')} onClick={() => handleViewChange('month')}>
                        Monthly
                    </button>
                </div>
            </div>

            {/* SUMMARY CARDS */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '32px' }}>
                <SummaryCard title="Revenue" value={totals.gross} icon={<DollarSign color="#3b82f6" />} borderColor="#3b82f6" bgColor="#eff6ff" />
                <SummaryCard title="Net Profit" value={totals.net} icon={<TrendingUp color="#10b981" />} borderColor="#10b981" bgColor="#ecfdf5" />
                <SummaryCard title="Fees" value={totals.fees} icon={<DollarSign color="#ef4444" />} borderColor="#ef4444" bgColor="#fef2f2" />
                <SummaryCard title="Shipping" value={totals.shipping} icon={<Package color="#f97316" />} borderColor="#f97316" bgColor="#fff7ed" />
            </div>

            {/* CHART SECTION */}
            <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)', height: '500px', width: '99%', display: 'block' }}>
                <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>
                    Profit/Loss Analysis ({viewMode === 'day' ? 'Daily' : 'Monthly'})
                </h3>

                <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={chartData} margin={{ top: 20, right: 30, bottom: 20, left: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ccc" vertical={false} />

                        <XAxis
                            dataKey="dateLabel"
                            scale="band"
                            stroke="#000"
                            tick={{ fill: '#000' }}
                            minTickGap={10}
                        />

                        <YAxis stroke="#000" tick={{ fill: '#000' }} tickFormatter={(value) => `$${value}`} />

                        <Tooltip
                            labelFormatter={(label, payload) => {
                                if (payload && payload.length > 0) {
                                    return `${label} (${payload[0].payload.count} Orders)`;
                                }
                                return label;
                            }}
                            formatter={(value) => [`$${value}`, '']}
                            contentStyle={{ backgroundColor: '#fff', border: '1px solid #ccc', color: '#000' }}
                        />

                        <Legend />

                        <Bar dataKey="shipping" stackId="a" name="Shipping" fill="#ffc658" barSize={viewMode === 'month' ? 40 : 20} />
                        <Bar dataKey="fees" stackId="a" name="Fees" fill="#ff8042" barSize={viewMode === 'month' ? 40 : 20} />
                        <Bar dataKey="gross" name="Revenue" fill="#413ea0" barSize={viewMode === 'month' ? 40 : 20} />

                        <Line type="monotone" dataKey="net" name="Net Profit" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} />
                    </ComposedChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

const SummaryCard = ({ title, value, icon, borderColor, bgColor }) => (
    <div style={{ backgroundColor: 'white', padding: '16px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', borderLeft: `4px solid ${borderColor}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
            <p style={{ color: '#6b7280', fontSize: '14px', margin: 0 }}>{title}</p>
            <p style={{ fontSize: '24px', fontWeight: 'bold', margin: '4px 0 0 0' }}>${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
        </div>
        <div style={{ padding: '12px', borderRadius: '50%', backgroundColor: bgColor, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{icon}</div>
    </div>
);

export default FinancialDashboard;