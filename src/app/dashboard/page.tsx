'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    BarChart3,
    TrendingUp,
    Users,
    DollarSign,
    Activity,
    LogOut,
    Home,
    Shield,
    Eye,
} from 'lucide-react';
import toast from 'react-hot-toast';
import LineChartComponent from '@/components/charts/LineChart';
import BarChartComponent from '@/components/charts/BarChart';
import PieChartComponent from '@/components/charts/PieChart';
import MetricCard from '@/components/ui/MetricCard';
import ExportButton from '@/components/ui/ExportButton';
import ChartBuilder from '@/components/ui/ChartBuilder';
import AIAnalysis from '@/components/ui/AIAnalysis';
import DataUpload from '@/components/ui/DataUpload';
import ExcelAnalysis from '@/components/ui/ExcelAnalysis';

export default function DashboardPage() {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [metrics, setMetrics] = useState<any[]>([]);
    const [uploadedData, setUploadedData] = useState<any[]>([]);
    const [customCharts, setCustomCharts] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Role-based permissions
    const isAdmin = user?.role === 'ADMIN';
    const isAnalyst = user?.role === 'ANALYST';
    const isViewer = user?.role === 'VIEWER';
    const canUpload = isAdmin || isAnalyst;
    const canAddCharts = isAdmin || isAnalyst;
    const canRemoveCharts = isAdmin;

    useEffect(() => {
        const demoUser = localStorage.getItem('demoUser');
        if (!demoUser) {
            router.push('/');
            return;
        }

        const userData = JSON.parse(demoUser);
        setUser(userData);
        setIsLoading(false);

        // Load saved charts from localStorage
        const savedCharts = localStorage.getItem('customCharts');
        if (savedCharts) {
            setCustomCharts(JSON.parse(savedCharts));
        }

        // Show role-specific welcome message
        const roleMessage = userData.role === 'ADMIN'
            ? 'Full access granted!'
            : userData.role === 'ANALYST'
                ? 'You can upload data and create charts!'
                : 'View-only access';
        toast.success(`Welcome ${userData.firstName}! ${roleMessage}`, { duration: 4000 });
    }, [router]);

    // Save charts to localStorage whenever they change
    useEffect(() => {
        if (customCharts.length > 0) {
            localStorage.setItem('customCharts', JSON.stringify(customCharts));
        }
    }, [customCharts]);

    const handleLogout = () => {
        localStorage.removeItem('demoUser');
        localStorage.removeItem('demoRole');
        router.push('/');
        toast.success('Logged out successfully');
    };

    const handleAddChart = (chart: any) => {
        if (!canAddCharts) {
            toast.error('You do not have permission to add charts');
            return;
        }
        setCustomCharts(prev => [...prev, chart]);
        toast.success('Chart added successfully!');
    };

    const handleRemoveChart = (chartId: string) => {
        if (!canRemoveCharts) {
            toast.error('Only admins can remove charts');
            return;
        }
        setCustomCharts(prev => prev.filter(c => c.id !== chartId));
        toast.success('Chart removed');
    };

    const handleDataUploaded = (data: any[], fileName: string) => {
        if (!canUpload) {
            toast.error('You do not have permission to upload data');
            return;
        }

        setUploadedData(data);

        // Convert uploaded data to metrics format
        const newMetrics = data.map((row, index) => ({
            id: `uploaded-${index}`,
            name: row.name || row.metric || 'Custom Metric',
            category: row.category || 'CUSTOM',
            value: Number(row.value || row.amount || 0),
            unit: row.unit || '',
            timestamp: row.date || row.timestamp || new Date().toISOString(),
        }));

        setMetrics(newMetrics);
        toast.success(`${fileName} uploaded! ${data.length} rows processed.`);
    };

    // Process metrics for charts
    const revenueData = metrics
        .filter((m) => m.category === 'REVENUE')
        .slice(0, 30)
        .reverse();

    const trafficData = metrics
        .filter((m) => m.category === 'TRAFFIC')
        .slice(0, 30)
        .reverse();

    const performanceData = metrics
        .filter((m) => m.category === 'PERFORMANCE')
        .slice(0, 30)
        .reverse();

    // Calculate summary metrics
    const totalRevenue = revenueData.reduce((sum, m) => sum + m.value, 0);
    const totalUsers = uploadedData.length || metrics.filter(m => m.category === 'ENGAGEMENT').length;
    const avgResponseTime = performanceData.reduce((sum, m) => sum + m.value, 0) / performanceData.length || 0;

    if (isLoading) {
        return (
            <div className="min-h-screen bg-dark-950 flex items-center justify-center">
                <div className="spinner" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-dark-950 via-dark-900 to-dark-950">
            {/* Fixed Header */}
            <header className="glass border-b border-white/10 sticky top-0 z-50 backdrop-blur-xl">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center space-x-3">
                            <BarChart3 className="w-8 h-8 text-primary-500" />
                            <div>
                                <h1 className="text-lg font-bold">RealTime Dashboard</h1>
                                <p className="text-xs text-dark-400 flex items-center space-x-2">
                                    <span>Welcome, {user?.firstName}!</span>
                                    {isAdmin && <Shield className="w-3 h-3 text-error-500" />}
                                    {isViewer && <Eye className="w-3 h-3 text-success-500" />}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-3">
                            <div className={`px-3 py-1 rounded-lg border ${isAdmin ? 'bg-error-500/10 border-error-500/20' :
                                    isAnalyst ? 'bg-primary-500/10 border-primary-500/20' :
                                        'bg-success-500/10 border-success-500/20'
                                }`}>
                                <span className={`text-xs font-medium ${isAdmin ? 'text-error-400' :
                                        isAnalyst ? 'text-primary-400' :
                                            'text-success-400'
                                    }`}>
                                    {uploadedData.length > 0 ? 'CUSTOM DATA' : user?.role}
                                </span>
                            </div>
                            <ExportButton />
                            <button onClick={() => router.push('/')} className="btn-ghost" title="Home">
                                <Home className="w-5 h-5" />
                            </button>
                            <button onClick={handleLogout} className="btn-ghost" title="Logout">
                                <LogOut className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Scrollable Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
                {/* Permission Notice for Viewers */}
                {isViewer && (
                    <div className="p-4 bg-warning-500/10 border border-warning-500/20 rounded-lg">
                        <div className="flex items-center space-x-2">
                            <Eye className="w-5 h-5 text-warning-500" />
                            <div>
                                <h4 className="font-semibold text-warning-500">View-Only Access</h4>
                                <p className="text-sm text-dark-400">You can view all charts and data, but cannot upload files or make changes.</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Data Upload Section - Only for Admin and Analyst */}
                {canUpload && <DataUpload onDataUploaded={handleDataUploaded} />}

                {/* Metric Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <MetricCard
                        title="Total Revenue"
                        value={`$${totalRevenue.toLocaleString('en-US', { maximumFractionDigits: 0 })}`}
                        change={12.5}
                        icon={DollarSign}
                        trend="up"
                    />
                    <MetricCard
                        title="Active Users"
                        value={totalUsers.toLocaleString()}
                        change={8.2}
                        icon={Users}
                        trend="up"
                    />
                    <MetricCard
                        title="Avg Response Time"
                        value={`${avgResponseTime.toFixed(0)}ms`}
                        change={-5.3}
                        icon={Activity}
                        trend="down"
                    />
                    <MetricCard
                        title="Data Points"
                        value={metrics.length.toLocaleString()}
                        change={uploadedData.length > 0 ? 100 : 0}
                        icon={TrendingUp}
                        trend="up"
                    />
                </div>

                {/* AI Analysis & Chart Builder */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <div className="lg:col-span-2">
                        <AIAnalysis metrics={metrics} />
                    </div>
                    {canAddCharts && (
                        <div>
                            <ChartBuilder onAddChart={handleAddChart} />
                        </div>
                    )}
                </div>

                {/* Excel Analysis - Only shown when data is uploaded */}
                {uploadedData.length > 0 && canUpload && (
                    <ExcelAnalysis
                        data={uploadedData}
                        fileName="uploaded-data.csv"
                        onCreateChart={handleAddChart}
                    />
                )}

                {/* Custom Charts - Display all added charts */}
                {customCharts.length > 0 && (
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <h2 className="text-xl font-bold">Custom Charts</h2>
                            {isAdmin && (
                                <span className="text-xs text-dark-400">Admin: You can remove any chart</span>
                            )}
                        </div>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            {customCharts.map((chart) => {
                                const chartData = metrics.filter(m =>
                                    m.category === chart.dataSource.toUpperCase() ||
                                    m.name.toLowerCase().includes(chart.dataSource)
                                ).slice(0, 30).reverse();

                                return (
                                    <div key={chart.id} className="card">
                                        <div className="flex justify-between items-center mb-4">
                                            <h3 className="text-lg font-semibold">{chart.title}</h3>
                                            {canRemoveCharts && (
                                                <button
                                                    onClick={() => handleRemoveChart(chart.id)}
                                                    className="btn-ghost text-xs text-error-500 hover:bg-error-500/10"
                                                >
                                                    Remove
                                                </button>
                                            )}
                                        </div>
                                        {chart.type === 'line' && <LineChartComponent data={chartData} />}
                                        {chart.type === 'bar' && <BarChartComponent data={chartData} />}
                                        {chart.type === 'pie' && <div className="h-[300px]"><PieChartComponent metrics={chartData} /></div>}
                                        {chart.type === 'area' && <LineChartComponent data={chartData} color="#f59e0b" />}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Default Charts - Only show if no custom charts or for viewers */}
                {(customCharts.length === 0 || metrics.length > 0) && (
                    <>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            {revenueData.length > 0 && (
                                <div className="card">
                                    <h3 className="text-lg font-semibold mb-4">Revenue Trend</h3>
                                    <LineChartComponent data={revenueData} />
                                </div>
                            )}

                            {trafficData.length > 0 && (
                                <div className="card">
                                    <h3 className="text-lg font-semibold mb-4">Page Views</h3>
                                    <BarChartComponent data={trafficData} />
                                </div>
                            )}
                        </div>

                        {performanceData.length > 0 && (
                            <div className="card">
                                <h3 className="text-lg font-semibold mb-4">API Performance</h3>
                                <LineChartComponent data={performanceData} color="#f59e0b" />
                            </div>
                        )}
                    </>
                )}

                {/* Data Table - Show uploaded data */}
                {uploadedData.length > 0 && (
                    <div className="card">
                        <h3 className="text-lg font-semibold mb-4">Uploaded Data Table</h3>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-white/10">
                                        {Object.keys(uploadedData[0]).map((key) => (
                                            <th key={key} className="text-left p-3 font-semibold text-dark-300">
                                                {key}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {uploadedData.slice(0, 50).map((row, idx) => (
                                        <tr key={idx} className="border-b border-white/5 hover:bg-white/5">
                                            {Object.values(row).map((value: any, i) => (
                                                <td key={i} className="p-3 text-dark-400">
                                                    {typeof value === 'number' ? value.toLocaleString() : value}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {uploadedData.length > 50 && (
                                <div className="text-center p-4 text-sm text-dark-500">
                                    Showing 50 of {uploadedData.length} rows
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
