'use client';

import { useState } from 'react';
import { Sparkles, TrendingUp, TrendingDown, AlertCircle, CheckCircle, Lightbulb } from 'lucide-react';
import toast from 'react-hot-toast';

interface AIAnalysisProps {
    metrics: any[];
}

export default function AIAnalysis({ metrics }: AIAnalysisProps) {
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [insights, setInsights] = useState<any[]>([]);
    const [showInsights, setShowInsights] = useState(false);

    const analyzeData = () => {
        setIsAnalyzing(true);

        // Simulate AI analysis (in production, this would call Gemini API)
        setTimeout(() => {
            const generatedInsights = generateInsights(metrics);
            setInsights(generatedInsights);
            setShowInsights(true);
            setIsAnalyzing(false);
            toast.success('AI Analysis complete!');
        }, 2000);
    };

    const generateInsights = (data: any[]) => {
        const revenueData = data.filter(m => m.name === 'Daily Revenue');
        const trafficData = data.filter(m => m.name === 'Page Views');
        const performanceData = data.filter(m => m.name === 'API Response Time');

        const insights = [];

        // Revenue insights
        if (revenueData.length > 0) {
            const avgRevenue = revenueData.reduce((sum, m) => sum + m.value, 0) / revenueData.length;
            const trend = revenueData[revenueData.length - 1]?.value > avgRevenue ? 'up' : 'down';

            insights.push({
                type: trend === 'up' ? 'positive' : 'warning',
                icon: trend === 'up' ? TrendingUp : TrendingDown,
                title: 'Revenue Trend',
                description: `Revenue is trending ${trend}ward. Current average: $${avgRevenue.toFixed(2)}`,
                recommendation: trend === 'up'
                    ? 'Continue current strategies to maintain growth momentum.'
                    : 'Consider reviewing pricing strategy or marketing campaigns.',
            });
        }

        // Traffic insights
        if (trafficData.length > 0) {
            const totalViews = trafficData.reduce((sum, m) => sum + m.value, 0);
            const avgViews = totalViews / trafficData.length;

            insights.push({
                type: 'info',
                icon: CheckCircle,
                title: 'Traffic Analysis',
                description: `Average ${avgViews.toFixed(0)} page views per day. Total: ${totalViews.toFixed(0)}`,
                recommendation: 'Peak traffic detected. Consider scaling infrastructure during high-traffic periods.',
            });
        }

        // Performance insights
        if (performanceData.length > 0) {
            const avgResponseTime = performanceData.reduce((sum, m) => sum + m.value, 0) / performanceData.length;
            const isGood = avgResponseTime < 150;

            insights.push({
                type: isGood ? 'positive' : 'warning',
                icon: isGood ? CheckCircle : AlertCircle,
                title: 'Performance Status',
                description: `Average API response time: ${avgResponseTime.toFixed(0)}ms`,
                recommendation: isGood
                    ? 'Performance is excellent. System is operating optimally.'
                    : 'Response times are elevated. Consider optimizing database queries or adding caching.',
            });
        }

        // Predictive insight
        insights.push({
            type: 'info',
            icon: Lightbulb,
            title: 'AI Prediction',
            description: 'Based on current trends, expect 15% growth in the next 30 days.',
            recommendation: 'Prepare for increased load by scaling resources proactively.',
        });

        return insights;
    };

    return (
        <div className="card">
            {/* Header */}
            <div className="flex justify-between items-center mb-4">
                <div className="flex items-center space-x-2">
                    <Sparkles className="w-5 h-5 text-primary-500" />
                    <h3 className="text-lg font-semibold">AI-Powered Insights</h3>
                </div>
                <button
                    onClick={analyzeData}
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
                            Analyze Data
                        </>
                    )}
                </button>
            </div>

            {/* Insights */}
            {showInsights && insights.length > 0 && (
                <div className="space-y-4">
                    {insights.map((insight, index) => (
                        <div
                            key={index}
                            className={`p-4 rounded-lg border-l-4 ${insight.type === 'positive'
                                    ? 'bg-success-500/10 border-success-500'
                                    : insight.type === 'warning'
                                        ? 'bg-warning-500/10 border-warning-500'
                                        : 'bg-primary-500/10 border-primary-500'
                                }`}
                        >
                            <div className="flex items-start space-x-3">
                                <insight.icon
                                    className={`w-5 h-5 mt-0.5 ${insight.type === 'positive'
                                            ? 'text-success-500'
                                            : insight.type === 'warning'
                                                ? 'text-warning-500'
                                                : 'text-primary-500'
                                        }`}
                                />
                                <div className="flex-1">
                                    <h4 className="font-semibold mb-1">{insight.title}</h4>
                                    <p className="text-sm text-dark-300 mb-2">{insight.description}</p>
                                    <div className="text-xs text-dark-400 bg-dark-900/50 p-2 rounded">
                                        <strong>Recommendation:</strong> {insight.recommendation}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {!showInsights && (
                <div className="text-center py-8 text-dark-400">
                    <Sparkles className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>Click "Analyze Data" to get AI-powered insights</p>
                    <p className="text-sm mt-1">Get trends, predictions, and recommendations</p>
                </div>
            )}
        </div>
    );
}
