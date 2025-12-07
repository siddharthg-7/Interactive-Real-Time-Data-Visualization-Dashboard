'use client';

import { useState } from 'react';
import { FileSpreadsheet, Sparkles, Download, BarChart3, LineChart as LineIcon, PieChart as PieIcon } from 'lucide-react';
import toast from 'react-hot-toast';

interface ExcelAnalysisProps {
    data: any[];
    fileName: string;
    onCreateChart: (config: any) => void;
}

export default function ExcelAnalysis({ data, fileName, onCreateChart }: ExcelAnalysisProps) {
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [report, setReport] = useState<any>(null);
    const [selectedChartType, setSelectedChartType] = useState('line');

    const analyzeExcel = () => {
        setIsAnalyzing(true);

        setTimeout(() => {
            const analysis = generateAnalysis(data);
            setReport(analysis);
            setIsAnalyzing(false);
            toast.success('Excel analysis complete!');
        }, 2000);
    };

    const generateAnalysis = (data: any[]) => {
        if (!data || data.length === 0) return null;

        // Detect columns
        const columns = Object.keys(data[0]);
        const numericColumns = columns.filter(col =>
            typeof data[0][col] === 'number'
        );

        // Calculate statistics
        const stats: any = {};
        numericColumns.forEach(col => {
            const values = data.map(row => Number(row[col])).filter(v => !isNaN(v));
            const sum = values.reduce((a, b) => a + b, 0);
            const avg = sum / values.length;
            const max = Math.max(...values);
            const min = Math.min(...values);

            stats[col] = {
                count: values.length,
                sum: sum.toFixed(2),
                average: avg.toFixed(2),
                max: max.toFixed(2),
                min: min.toFixed(2),
                range: (max - min).toFixed(2),
            };
        });

        // Detect trends
        const trends: any[] = [];
        numericColumns.forEach(col => {
            const values = data.map(row => Number(row[col])).filter(v => !isNaN(v));
            if (values.length > 1) {
                const first = values[0];
                const last = values[values.length - 1];
                const change = ((last - first) / first * 100).toFixed(2);
                trends.push({
                    column: col,
                    direction: last > first ? 'up' : 'down',
                    change: change + '%',
                });
            }
        });

        // Generate insights
        const insights = [
            `Dataset contains ${data.length} rows and ${columns.length} columns`,
            `Found ${numericColumns.length} numeric columns for analysis`,
            `Total data points: ${data.length * numericColumns.length}`,
        ];

        // Recommendations
        const recommendations = [
            'Consider creating line charts for time-series data',
            'Use bar charts to compare different categories',
            'Pie charts work well for showing proportions',
            'Monitor trends to identify growth opportunities',
        ];

        return {
            fileName,
            rowCount: data.length,
            columnCount: columns.length,
            columns,
            numericColumns,
            stats,
            trends,
            insights,
            recommendations,
        };
    };

    const createChartFromExcel = () => {
        if (!report || report.numericColumns.length === 0) {
            toast.error('No numeric data found for charting');
            return;
        }

        const column = report.numericColumns[0];
        const chartConfig = {
            id: `excel-chart-${Date.now()}`,
            type: selectedChartType,
            title: `${fileName} - ${column}`,
            dataSource: column,
            createdAt: new Date().toISOString(),
        };

        onCreateChart(chartConfig);
        toast.success(`Chart created for ${column}!`);
    };

    const downloadReport = () => {
        if (!report) return;

        const reportText = `
EXCEL ANALYSIS REPORT
=====================
File: ${report.fileName}
Generated: ${new Date().toLocaleString()}

OVERVIEW
--------
Rows: ${report.rowCount}
Columns: ${report.columnCount}
Numeric Columns: ${report.numericColumns.length}

COLUMNS
-------
${report.columns.join(', ')}

STATISTICS
----------
${Object.entries(report.stats).map(([col, stats]: [string, any]) => `
${col}:
  Count: ${stats.count}
  Sum: ${stats.sum}
  Average: ${stats.average}
  Max: ${stats.max}
  Min: ${stats.min}
  Range: ${stats.range}
`).join('\n')}

TRENDS
------
${report.trends.map((t: any) => `${t.column}: ${t.direction === 'up' ? '↑' : '↓'} ${t.change}`).join('\n')}

INSIGHTS
--------
${report.insights.map((i: string, idx: number) => `${idx + 1}. ${i}`).join('\n')}

RECOMMENDATIONS
---------------
${report.recommendations.map((r: string, idx: number) => `${idx + 1}. ${r}`).join('\n')}
    `.trim();

        const blob = new Blob([reportText], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `analysis-${fileName}-${Date.now()}.txt`;
        link.click();
        URL.revokeObjectURL(url);
        toast.success('Report downloaded!');
    };

    if (!data || data.length === 0) {
        return null;
    }

    return (
        <div className="card">
            {/* Header */}
            <div className="flex justify-between items-center mb-4">
                <div className="flex items-center space-x-2">
                    <FileSpreadsheet className="w-5 h-5 text-success-500" />
                    <h3 className="text-lg font-semibold">Excel Analysis</h3>
                </div>
                <div className="flex space-x-2">
                    {report && (
                        <button onClick={downloadReport} className="btn-secondary text-sm">
                            <Download className="w-4 h-4 mr-2" />
                            Download Report
                        </button>
                    )}
                    <button
                        onClick={analyzeExcel}
                        disabled={isAnalyzing}
                        className="btn-primary text-sm"
                    >
                        {isAnalyzing ? (
                            <>
                                <div className="spinner w-4 h-4 mr-2" />
                                Analyzing...
                            </>
                        ) : (
                            <>
                                <Sparkles className="w-4 h-4 mr-2" />
                                Analyze Excel
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Report */}
            {report && (
                <div className="space-y-4">
                    {/* Overview */}
                    <div className="grid grid-cols-3 gap-4">
                        <div className="p-4 bg-primary-500/10 rounded-lg border border-primary-500/20">
                            <div className="text-2xl font-bold text-primary-500">{report.rowCount}</div>
                            <div className="text-sm text-dark-400">Rows</div>
                        </div>
                        <div className="p-4 bg-success-500/10 rounded-lg border border-success-500/20">
                            <div className="text-2xl font-bold text-success-500">{report.columnCount}</div>
                            <div className="text-sm text-dark-400">Columns</div>
                        </div>
                        <div className="p-4 bg-warning-500/10 rounded-lg border border-warning-500/20">
                            <div className="text-2xl font-bold text-warning-500">{report.numericColumns.length}</div>
                            <div className="text-sm text-dark-400">Numeric</div>
                        </div>
                    </div>

                    {/* Statistics */}
                    <div className="p-4 glass rounded-lg">
                        <h4 className="font-semibold mb-3">Statistics</h4>
                        <div className="space-y-3">
                            {Object.entries(report.stats).map(([col, stats]: [string, any]) => (
                                <div key={col} className="p-3 bg-dark-900/50 rounded">
                                    <div className="font-medium mb-2">{col}</div>
                                    <div className="grid grid-cols-3 gap-2 text-xs text-dark-400">
                                        <div>Avg: <span className="text-white">{stats.average}</span></div>
                                        <div>Max: <span className="text-success-500">{stats.max}</span></div>
                                        <div>Min: <span className="text-error-500">{stats.min}</span></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Trends */}
                    <div className="p-4 glass rounded-lg">
                        <h4 className="font-semibold mb-3">Trends</h4>
                        <div className="space-y-2">
                            {report.trends.map((trend: any, idx: number) => (
                                <div key={idx} className="flex justify-between items-center p-2 bg-dark-900/50 rounded">
                                    <span className="text-sm">{trend.column}</span>
                                    <span className={`text-sm font-semibold ${trend.direction === 'up' ? 'text-success-500' : 'text-error-500'}`}>
                                        {trend.direction === 'up' ? '↑' : '↓'} {trend.change}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Chart Selection */}
                    <div className="p-4 bg-primary-500/10 rounded-lg border border-primary-500/20">
                        <h4 className="font-semibold mb-3">Create Chart from Data</h4>
                        <div className="grid grid-cols-3 gap-3 mb-3">
                            <button
                                onClick={() => setSelectedChartType('line')}
                                className={`p-3 rounded-lg border-2 transition-all ${selectedChartType === 'line'
                                        ? 'border-primary-500 bg-primary-500/20'
                                        : 'border-white/10 hover:border-white/20'
                                    }`}
                            >
                                <LineIcon className="w-6 h-6 mx-auto mb-1 text-blue-500" />
                                <div className="text-xs">Line</div>
                            </button>
                            <button
                                onClick={() => setSelectedChartType('bar')}
                                className={`p-3 rounded-lg border-2 transition-all ${selectedChartType === 'bar'
                                        ? 'border-primary-500 bg-primary-500/20'
                                        : 'border-white/10 hover:border-white/20'
                                    }`}
                            >
                                <BarChart3 className="w-6 h-6 mx-auto mb-1 text-green-500" />
                                <div className="text-xs">Bar</div>
                            </button>
                            <button
                                onClick={() => setSelectedChartType('pie')}
                                className={`p-3 rounded-lg border-2 transition-all ${selectedChartType === 'pie'
                                        ? 'border-primary-500 bg-primary-500/20'
                                        : 'border-white/10 hover:border-white/20'
                                    }`}
                            >
                                <PieIcon className="w-6 h-6 mx-auto mb-1 text-purple-500" />
                                <div className="text-xs">Pie</div>
                            </button>
                        </div>
                        <button onClick={createChartFromExcel} className="btn-primary w-full">
                            Create {selectedChartType.charAt(0).toUpperCase() + selectedChartType.slice(1)} Chart
                        </button>
                    </div>

                    {/* Insights */}
                    <div className="p-4 glass rounded-lg">
                        <h4 className="font-semibold mb-3">AI Insights</h4>
                        <ul className="space-y-2 text-sm text-dark-300">
                            {report.insights.map((insight: string, idx: number) => (
                                <li key={idx} className="flex items-start">
                                    <span className="text-primary-500 mr-2">•</span>
                                    {insight}
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Recommendations */}
                    <div className="p-4 bg-success-500/10 rounded-lg border border-success-500/20">
                        <h4 className="font-semibold mb-3">Recommendations</h4>
                        <ul className="space-y-2 text-sm text-dark-300">
                            {report.recommendations.map((rec: string, idx: number) => (
                                <li key={idx} className="flex items-start">
                                    <span className="text-success-500 mr-2">✓</span>
                                    {rec}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}

            {!report && (
                <div className="text-center py-8 text-dark-400">
                    <Sparkles className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>Click "Analyze Excel" to generate a comprehensive report</p>
                    <p className="text-sm mt-1">Get statistics, trends, and chart recommendations</p>
                </div>
            )}
        </div>
    );
}
