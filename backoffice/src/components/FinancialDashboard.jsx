import React, { useEffect, useState } from 'react';
import {
    ComposedChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    Brush
} from 'recharts';
import { DollarSign, TrendingUp, Package } from 'lucide-react';

// Replace with your actual import
import { Remote } from '../api/Remote';

const FinancialDashboard = () => {
    const [rawOrders, setRawOrders] = useState([]);
    const [chartData, setChartData] = useState([]);
    const [viewMode, setViewMode] = useState('day');
    const [loading, setLoading] = useState(true);
    const [totals, setTotals] = useState({ gross: 0, net: 0, fees: 0, shipping: 0, inventory: 0 });

    useEffect(() => {
        async function fetchData() {
            try {
                const response = await Remote.getPnlData();
                const orders = Array.isArray(response) ? response : (response.data || []);

                setRawOrders(orders);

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

    const handleViewChange = (mode) => {
        setViewMode(mode);
        const processed = aggregateData(rawOrders, mode);
        setChartData(processed);
        calculateTotals(processed);
    };

    const aggregateData = (orders, mode) => {
        const grouped = orders.reduce((acc, order) => {
            const dateStr = order.date || '';
            let groupKey;
            let displayLabel;

            if (mode === 'month') {
                groupKey = dateStr.substring(0, 7);
                const [year, month] = groupKey.split('-');
                const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
                displayLabel = month && year ? `${monthNames[parseInt(month) - 1]} '${year.substring(2)}` : groupKey;
            } else {
                groupKey = dateStr.substring(0, 10);
                displayLabel = groupKey.substring(5);
            }

            if (!groupKey || groupKey.length < 7) return acc;

            if (!acc[groupKey]) {
                acc[groupKey] = {
                    sortKey: groupKey,
                    dateLabel: displayLabel,
                    gross: 0,
                    fees: 0,
                    shipping: 0,
                    inventory: 0,
                    net: 0,
                    count: 0
                };
            }

            const gross = parseFloat(order.total || order.Total || 0);
            const fees = parseFloat(order.site_fee || order.siteFee || 0);
            const shipping = parseFloat(order.shipping_paid || order.shippingPaid || 0);
            const inventory = parseFloat(order.inventory_cost || order.inventoryCost || 0);
            const net = gross - fees - shipping - inventory;

            acc[groupKey].gross += gross;
            acc[groupKey].fees += fees;
            acc[groupKey].shipping += shipping;
            acc[groupKey].inventory += inventory;
            acc[groupKey].net += net;
            acc[groupKey].count += 1;

            return acc;
        }, {});

        return Object.values(grouped)
            .sort((a, b) => a.sortKey.localeCompare(b.sortKey))
            .map(item => ({
                ...item,
                gross: parseFloat(item.gross.toFixed(2)),
                fees: parseFloat(item.fees.toFixed(2)),
                shipping: parseFloat(item.shipping.toFixed(2)),
                inventory: parseFloat(item.inventory.toFixed(2)),
                net: parseFloat(item.net.toFixed(2))
            }));
    };

    const calculateTotals = (data) => {
        const t = data.reduce((acc, curr) => ({
            gross: acc.gross + curr.gross,
            net: acc.net + curr.net,
            fees: acc.fees + curr.fees,
            shipping: acc.shipping + curr.shipping,
            inventory: acc.inventory + curr.inventory
        }), { gross: 0, net: 0, fees: 0, shipping: 0, inventory: 0 });
        setTotals(t);
    };

    if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}>Loading...</div>;

    const containerStyle = { padding: '24px', backgroundColor: '#f9fafb', minHeight: '100vh', fontFamily: 'sans-serif' };
    const headerRowStyle = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' };
    const buttonGroupStyle = { display: 'flex', gap: '8px', backgroundColor: '#e5e7eb', padding: '4px', borderRadius: '8px' };

    const getButtonStyle = (mode) => ({
        padding: '6px 16px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontWeight: '600',
        backgroundColor: viewMode === mode ? 'white' : 'transparent',
        color: viewMode === mode ? '#1f2937' : '#6b7280',
        boxShadow: viewMode === mode ? '0 1px 2px rgba(0,0,0,0.1)' : 'none'
    });

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            return (
                <div style={{ backgroundColor: '#fff', border: '1px solid #ccc', padding: '10px', borderRadius: '4px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                    <p style={{ fontWeight: 'bold', marginBottom: '8px', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>
                        {label}
                    </p>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '8px', fontSize: '13px' }}>
                        <span style={{ color: '#8b5cf6' }}>Inventory:</span> <span>-${data.inventory.toFixed(2)}</span>
                        <span style={{ color: '#ef4444' }}>Fees:</span> <span>-${data.fees.toFixed(2)}</span>
                        <span style={{ color: '#f97316' }}>Shipping:</span> <span>-${data.shipping.toFixed(2)}</span>
                        <div style={{ fontWeight: 'bold', color: '#10b981' }}>Net Profit:</div>
                        <div style={{ fontWeight: 'bold', color: '#10b981' }}>${data.net.toFixed(2)}</div>
                        <div style={{ borderTop: '1px solid #eee', marginTop: '4px', paddingTop: '4px', color: '#1f2937' }}>Total Revenue:</div>
                        <div style={{ borderTop: '1px solid #eee', marginTop: '4px', paddingTop: '4px', fontWeight: 'bold' }}>${data.gross.toFixed(2)}</div>
                    </div>
                </div>
            );
        }
        return null;
    };

    return (
        <div style={containerStyle}>
            <div style={headerRowStyle}>
                <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1f2937' }}>Financial Dashboard</h1>
                <div style={buttonGroupStyle}>
                    <button style={getButtonStyle('day')} onClick={() => handleViewChange('day')}>Daily</button>
                    <button style={getButtonStyle('month')} onClick={() => handleViewChange('month')}>Monthly</button>
                </div>
            </div>

            {/* SUMMARY CARDS GRID (Updated to 3 columns) */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px', marginBottom: '32px' }}>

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

                {/* TOTAL EXPENSES CARD WITH BREAKDOWN */}
                <SummaryCard
                    title="Total Expenses"
                    value={totals.fees + totals.shipping + totals.inventory}
                    icon={<DollarSign color="#ef4444" />}
                    borderColor="#ef4444"
                    bgColor="#fef2f2"
                    breakdown={[
                        { label: 'Fees', value: totals.fees, color: '#ef4444' },
                        { label: 'Shipping', value: totals.shipping, color: '#f97316' },
                        { label: 'Inventory', value: totals.inventory, color: '#8b5cf6' }
                    ]}
                />
            </div>

            <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)', height: '500px', width: '99%', display: 'block' }}>
                <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>
                    Profit/Loss Analysis ({viewMode === 'day' ? 'Daily' : 'Monthly'})
                </h3>

                <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart
                        key={viewMode + chartData.length}
                        data={chartData}
                        margin={{ top: 20, right: 30, bottom: 20, left: 20 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" stroke="#ccc" vertical={false} />
                        <XAxis dataKey="dateLabel" scale="band" stroke="#000" tick={{ fill: '#000' }} minTickGap={10} />
                        <YAxis stroke="#000" tick={{ fill: '#000' }} tickFormatter={(value) => `$${value}`} />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend verticalAlign="top" wrapperStyle={{ paddingBottom: '20px' }} />

                        {/* REVENUE STACK */}
                        <Bar dataKey="inventory" stackId="revenue" name="Inventory" fill="#8b5cf6" barSize={viewMode === 'month' ? 40 : 20} />
                        <Bar dataKey="shipping" stackId="revenue" name="Shipping" fill="#f97316" barSize={viewMode === 'month' ? 40 : 20} />
                        <Bar dataKey="fees" stackId="revenue" name="Fees" fill="#ef4444" barSize={viewMode === 'month' ? 40 : 20} />
                        <Bar dataKey="net" stackId="revenue" name="Profit (in Revenue)" fill="#10b981" barSize={viewMode === 'month' ? 40 : 20} />

                        {/* PROFIT COMPARISON */}
                        <Bar dataKey="net" stackId="profit" name="Net Profit" fill="#10b981" barSize={viewMode === 'month' ? 40 : 20} />

                        {viewMode === 'day' && chartData.length > 0 && (
                            <Brush
                                dataKey="dateLabel"
                                height={30}
                                stroke="#8884d8"
                                startIndex={Math.max(0, chartData.length - 30)}
                                endIndex={Math.max(0, chartData.length - 1)}
                            />
                        )}
                    </ComposedChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

const SummaryCard = ({ title, value, icon, borderColor, bgColor, breakdown }) => (
    <div style={{
        backgroundColor: 'white',
        padding: '16px',
        borderRadius: '8px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        borderLeft: `4px solid ${borderColor}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '100px' // Fixed height keeps cards uniform
    }}>

        {/* SECTION 1: TITLE AND TOTAL */}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <p style={{ color: '#6b7280', fontSize: '13px', margin: 0, fontWeight: '500' }}>{title}</p>
            <p style={{ fontSize: '22px', fontWeight: 'bold', margin: '2px 0 0 0', color: '#1f2937' }}>
                ${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
        </div>

        {/* SECTION 2: BREAKDOWN (Middle - Compact) */}
        {breakdown && (
            <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '2px',
                fontSize: '11px',
                color: '#6b7280',
                borderLeft: '1px solid #e5e7eb', // Divider line
                paddingLeft: '12px',
                marginLeft: '12px',
                marginRight: 'auto' // Pushes the Icon to the far right
            }}>
                {breakdown.map((item, index) => (
                    <div key={index} style={{ display: 'flex', alignItems: 'center' }}>
                        <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: item.color, marginRight: '6px' }}></div>
                        <span style={{ minWidth: '55px' }}>{item.label}:</span>
                        <span style={{ fontWeight: '600', color: '#374151' }}>
              ${item.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
                    </div>
                ))}
            </div>
        )}

        {/* SECTION 3: ICON (Right) */}
        <div style={{
            padding: '10px',
            borderRadius: '50%',
            backgroundColor: bgColor,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginLeft: breakdown ? '0' : 'auto' // Ensure icon stays right if no breakdown
        }}>
            {icon}
        </div>
    </div>
);

export default FinancialDashboard;