'use client';

import { useState } from 'react';
import { Plus, BarChart3, LineChart as LineChartIcon, PieChart as PieChartIcon, TrendingUp, X } from 'lucide-react';
import toast from 'react-hot-toast';

interface ChartBuilderProps {
    onAddChart: (chart: any) => void;
}

export default function ChartBuilder({ onAddChart }: ChartBuilderProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [chartType, setChartType] = useState('line');
    const [chartTitle, setChartTitle] = useState('');
    const [dataSource, setDataSource] = useState('revenue');

    const chartTypes = [
        { id: 'line', name: 'Line Chart', icon: LineChartIcon, color: 'text-blue-500' },
        { id: 'bar', name: 'Bar Chart', icon: BarChart3, color: 'text-green-500' },
        { id: 'pie', name: 'Pie Chart', icon: PieChartIcon, color: 'text-purple-500' },
        { id: 'area', name: 'Area Chart', icon: TrendingUp, color: 'text-orange-500' },
    ];

    const dataSources = [
        { id: 'revenue', name: 'Daily Revenue', category: 'REVENUE' },
        { id: 'users', name: 'Active Users', category: 'ENGAGEMENT' },
        { id: 'pageviews', name: 'Page Views', category: 'TRAFFIC' },
        { id: 'performance', name: 'API Response Time', category: 'PERFORMANCE' },
    ];

    const handleAddChart = () => {
        if (!chartTitle.trim()) {
            toast.error('Please enter a chart title');
            return;
        }

        const newChart = {
            id: `chart-${Date.now()}`,
            type: chartType,
            title: chartTitle,
            dataSource: dataSource,
            createdAt: new Date().toISOString(),
        };

        onAddChart(newChart);
        toast.success(`${chartTitle} added successfully!`);

        // Reset form
        setChartTitle('');
        setChartType('line');
        setDataSource('revenue');
        setIsOpen(false);
    };

    return (
        <>
            {/* Add Chart Button */}
            <button
                onClick={() => setIsOpen(true)}
                className="btn-primary flex items-center space-x-2"
            >
                <Plus className="w-5 h-5" />
                <span>Add Chart</span>
            </button>

            {/* Chart Builder Modal */}
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="card max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        {/* Header */}
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold gradient-text">Create New Chart</h2>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="btn-ghost p-2"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Chart Title */}
                        <div className="mb-6">
                            <label className="block text-sm font-medium mb-2">Chart Title</label>
                            <input
                                type="text"
                                value={chartTitle}
                                onChange={(e) => setChartTitle(e.target.value)}
                                placeholder="e.g., Monthly Revenue Trend"
                                className="input w-full"
                            />
                        </div>

                        {/* Chart Type Selection */}
                        <div className="mb-6">
                            <label className="block text-sm font-medium mb-3">Chart Type</label>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                {chartTypes.map((type) => (
                                    <button
                                        key={type.id}
                                        onClick={() => setChartType(type.id)}
                                        className={`p-4 rounded-lg border-2 transition-all ${chartType === type.id
                                                ? 'border-primary-500 bg-primary-500/10'
                                                : 'border-white/10 hover:border-white/20'
                                            }`}
                                    >
                                        <type.icon className={`w-8 h-8 mx-auto mb-2 ${type.color}`} />
                                        <div className="text-sm font-medium">{type.name}</div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Data Source Selection */}
                        <div className="mb-6">
                            <label className="block text-sm font-medium mb-3">Data Source</label>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {dataSources.map((source) => (
                                    <button
                                        key={source.id}
                                        onClick={() => setDataSource(source.id)}
                                        className={`p-4 rounded-lg border-2 text-left transition-all ${dataSource === source.id
                                                ? 'border-primary-500 bg-primary-500/10'
                                                : 'border-white/10 hover:border-white/20'
                                            }`}
                                    >
                                        <div className="font-medium">{source.name}</div>
                                        <div className="text-xs text-dark-400 mt-1">{source.category}</div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Preview */}
                        <div className="mb-6 p-4 glass rounded-lg">
                            <div className="text-sm text-dark-400 mb-2">Preview:</div>
                            <div className="font-medium">{chartTitle || 'Untitled Chart'}</div>
                            <div className="text-sm text-dark-500 mt-1">
                                {chartTypes.find(t => t.id === chartType)?.name} • {dataSources.find(d => d.id === dataSource)?.name}
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex space-x-3">
                            <button
                                onClick={handleAddChart}
                                className="btn-primary flex-1"
                            >
                                Add Chart
                            </button>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="btn-secondary flex-1"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
