'use client';

import { useState, useRef } from 'react';
import { Upload, FileSpreadsheet, X, CheckCircle, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

interface DataUploadProps {
    onDataUploaded: (data: any[], fileName: string) => void;
}

export default function DataUpload({ onDataUploaded }: DataUploadProps) {
    const [isDragging, setIsDragging] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [uploadedFile, setUploadedFile] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);

        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFile(files[0]);
        }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            handleFile(files[0]);
        }
    };

    const handleFile = async (file: File) => {
        const fileName = file.name;
        const fileExtension = fileName.split('.').pop()?.toLowerCase();

        // Validate file type
        if (!['csv', 'xlsx', 'xls'].includes(fileExtension || '')) {
            toast.error('Please upload a CSV or Excel file');
            return;
        }

        setIsProcessing(true);
        setUploadedFile(fileName);

        try {
            const text = await file.text();
            const data = parseCSV(text);

            if (data.length === 0) {
                toast.error('No data found in file');
                setIsProcessing(false);
                return;
            }

            // Process and send data
            onDataUploaded(data, fileName);
            toast.success(`${fileName} uploaded successfully! ${data.length} rows processed.`);
            setIsProcessing(false);
        } catch (error) {
            console.error('Error processing file:', error);
            toast.error('Error processing file. Please check the format.');
            setIsProcessing(false);
            setUploadedFile(null);
        }
    };

    const parseCSV = (text: string): any[] => {
        const lines = text.split('\n').filter(line => line.trim());
        if (lines.length < 2) return [];

        const headers = lines[0].split(',').map(h => h.trim());
        const data = [];

        for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(',').map(v => v.trim());
            const row: any = {};

            headers.forEach((header, index) => {
                const value = values[index];
                // Try to parse as number
                row[header] = isNaN(Number(value)) ? value : Number(value);
            });

            data.push(row);
        }

        return data;
    };

    const clearFile = () => {
        setUploadedFile(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    return (
        <div className="card">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                    <FileSpreadsheet className="w-5 h-5 text-primary-500" />
                    <h3 className="text-lg font-semibold">Upload Data</h3>
                </div>
                {uploadedFile && (
                    <button onClick={clearFile} className="btn-ghost text-sm">
                        <X className="w-4 h-4" />
                    </button>
                )}
            </div>

            {!uploadedFile ? (
                <>
                    {/* Drag & Drop Area */}
                    <div
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all ${isDragging
                                ? 'border-primary-500 bg-primary-500/10'
                                : 'border-white/20 hover:border-primary-500/50 hover:bg-white/5'
                            }`}
                    >
                        <Upload className={`w-12 h-12 mx-auto mb-4 ${isDragging ? 'text-primary-500' : 'text-dark-400'}`} />

                        {isProcessing ? (
                            <div className="space-y-2">
                                <div className="spinner w-8 h-8 mx-auto" />
                                <p className="text-sm text-dark-300">Processing file...</p>
                            </div>
                        ) : (
                            <>
                                <p className="text-lg font-medium mb-2">
                                    {isDragging ? 'Drop your file here' : 'Drop your file here or click to browse'}
                                </p>
                                <p className="text-sm text-dark-400">
                                    Supports CSV, XLSX, XLS files
                                </p>
                                <p className="text-xs text-dark-500 mt-2">
                                    Max file size: 10MB
                                </p>
                            </>
                        )}
                    </div>

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".csv,.xlsx,.xls"
                        onChange={handleFileSelect}
                        className="hidden"
                    />

                    {/* Instructions */}
                    <div className="mt-4 p-4 bg-primary-500/10 rounded-lg border border-primary-500/20">
                        <h4 className="text-sm font-semibold mb-2 flex items-center">
                            <AlertCircle className="w-4 h-4 mr-2 text-primary-500" />
                            File Format Requirements:
                        </h4>
                        <ul className="text-xs text-dark-400 space-y-1">
                            <li>• First row should contain column headers</li>
                            <li>• Include columns like: date, value, category, name</li>
                            <li>• Numeric values for metrics (revenue, users, etc.)</li>
                            <li>• Dates in standard format (YYYY-MM-DD)</li>
                        </ul>
                    </div>
                </>
            ) : (
                /* Upload Success */
                <div className="p-6 bg-success-500/10 rounded-lg border border-success-500/20">
                    <div className="flex items-start space-x-3">
                        <CheckCircle className="w-6 h-6 text-success-500 flex-shrink-0 mt-0.5" />
                        <div className="flex-1">
                            <h4 className="font-semibold text-success-500 mb-1">File Uploaded Successfully!</h4>
                            <p className="text-sm text-dark-300 mb-2">{uploadedFile}</p>
                            <p className="text-xs text-dark-400">
                                Data is being analyzed and visualized below. Charts will update automatically.
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
