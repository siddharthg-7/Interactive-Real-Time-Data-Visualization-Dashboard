'use client';

import { useState } from 'react';
import { Download, FileText, Image as ImageIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { exportDashboardToHTML, exportDashboardToPDF, exportDashboardState } from '@/lib/utils/export';

export default function ExportButton() {
    const [isExporting, setIsExporting] = useState(false);
    const [showMenu, setShowMenu] = useState(false);

    const handleExportHTML = async () => {
        setIsExporting(true);
        try {
            await exportDashboardToHTML({
                filename: `dashboard-${new Date().toISOString().split('T')[0]}.html`,
                title: 'RealTime Dashboard Export',
                includeStyles: true,
            });
            toast.success('Dashboard exported to HTML!');
        } catch (error) {
            toast.error('Export failed');
            console.error(error);
        } finally {
            setIsExporting(false);
            setShowMenu(false);
        }
    };

    const handleExportPDF = async () => {
        setIsExporting(true);
        try {
            await exportDashboardToPDF(`dashboard-${new Date().toISOString().split('T')[0]}.pdf`);
            toast.success('Dashboard exported to PDF!');
        } catch (error) {
            toast.error('Export failed');
            console.error(error);
        } finally {
            setIsExporting(false);
            setShowMenu(false);
        }
    };

    const handleExportState = () => {
        try {
            exportDashboardState();
            toast.success('Dashboard state exported!');
        } catch (error) {
            toast.error('Export failed');
            console.error(error);
        } finally {
            setShowMenu(false);
        }
    };

    return (
        <div className="relative">
            <button
                onClick={() => setShowMenu(!showMenu)}
                className="btn-ghost flex items-center space-x-2"
                disabled={isExporting}
                title="Export Dashboard"
            >
                {isExporting ? (
                    <div className="spinner w-5 h-5" />
                ) : (
                    <Download className="w-5 h-5" />
                )}
                <span className="hidden sm:inline">Export</span>
            </button>

            {showMenu && (
                <>
                    <div
                        className="fixed inset-0 z-40"
                        onClick={() => setShowMenu(false)}
                    />
                    <div className="absolute right-0 mt-2 w-48 glass border border-white/10 rounded-lg shadow-lg z-50 overflow-hidden">
                        <button
                            onClick={handleExportHTML}
                            className="w-full px-4 py-3 text-left hover:bg-white/5 flex items-center space-x-3 transition-colors"
                        >
                            <FileText className="w-4 h-4 text-primary-500" />
                            <span className="text-sm">Export as HTML</span>
                        </button>

                        <button
                            onClick={handleExportPDF}
                            className="w-full px-4 py-3 text-left hover:bg-white/5 flex items-center space-x-3 transition-colors border-t border-white/5"
                        >
                            <ImageIcon className="w-4 h-4 text-success-500" />
                            <span className="text-sm">Export as PDF</span>
                        </button>

                        <button
                            onClick={handleExportState}
                            className="w-full px-4 py-3 text-left hover:bg-white/5 flex items-center space-x-3 transition-colors border-t border-white/5"
                        >
                            <Download className="w-4 h-4 text-warning-500" />
                            <span className="text-sm">Export State (JSON)</span>
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}
