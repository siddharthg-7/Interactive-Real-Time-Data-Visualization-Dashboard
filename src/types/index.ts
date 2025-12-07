// Type definitions for the dashboard application

import { UserRole, UserStatus, WidgetType, MetricCategory, ActivityType } from '@prisma/client';

// ============================================
// USER & AUTH TYPES
// ============================================

export interface User {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    role: UserRole;
    status: UserStatus;
    avatar?: string;
    createdAt: Date;
    updatedAt: Date;
    lastLoginAt?: Date;
}

export interface AuthUser extends User {
    token: string;
}

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface RegisterData extends LoginCredentials {
    firstName: string;
    lastName: string;
}

export interface JWTPayload {
    userId: string;
    email: string;
    role: UserRole;
    iat?: number;
    exp?: number;
}

// ============================================
// DASHBOARD & WIDGET TYPES
// ============================================

export interface Dashboard {
    id: string;
    name: string;
    description?: string;
    userId: string;
    isPublic: boolean;
    layout?: GridLayout;
    config?: Record<string, any>;
    createdAt: Date;
    updatedAt: Date;
    widgets?: Widget[];
}

export interface Widget {
    id: string;
    dashboardId: string;
    type: WidgetType;
    title: string;
    config: WidgetConfig;
    dataQuery: DataQuery;
    position: GridPosition;
    createdAt: Date;
    updatedAt: Date;
}

export interface GridLayout {
    cols: number;
    rowHeight: number;
    breakpoints?: Record<string, number>;
}

export interface GridPosition {
    x: number;
    y: number;
    w: number;
    h: number;
}

export interface WidgetConfig {
    xAxis?: string;
    yAxis?: string;
    color?: string;
    colors?: string[];
    fill?: boolean;
    gradient?: boolean;
    showLabels?: boolean;
    orientation?: 'vertical' | 'horizontal';
    format?: 'number' | 'currency' | 'percentage';
    trend?: boolean;
    [key: string]: any;
}

export interface DataQuery {
    metric?: string;
    category?: MetricCategory;
    timeRange?: string;
    groupBy?: string;
    aggregate?: 'sum' | 'avg' | 'min' | 'max' | 'count';
    filters?: Record<string, any>;
    limit?: number;
    offset?: number;
}

// ============================================
// METRICS & DATA TYPES
// ============================================

export interface Metric {
    id: string;
    name: string;
    category: MetricCategory;
    value: number;
    unit?: string;
    metadata?: Record<string, any>;
    timestamp: Date;
    createdAt: Date;
}

export interface MetricDataPoint {
    timestamp: Date;
    value: number;
    label?: string;
}

export interface ChartData {
    labels: string[];
    datasets: ChartDataset[];
}

export interface ChartDataset {
    label: string;
    data: number[];
    backgroundColor?: string | string[];
    borderColor?: string | string[];
    borderWidth?: number;
    fill?: boolean;
}

export interface TimeSeriesData {
    data: MetricDataPoint[];
    metadata?: {
        min: number;
        max: number;
        avg: number;
        total: number;
    };
}

// ============================================
// EVENT & ACTIVITY TYPES
// ============================================

export interface Event {
    id: string;
    eventType: string;
    eventName: string;
    userId?: string;
    properties?: Record<string, any>;
    timestamp: Date;
}

export interface ActivityLog {
    id: string;
    userId: string;
    action: ActivityType;
    resource: string;
    resourceId?: string;
    details?: Record<string, any>;
    ipAddress?: string;
    userAgent?: string;
    timestamp: Date;
}

// ============================================
// API TYPES
// ============================================

export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}

export interface PaginatedResponse<T> {
    data: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}

export interface ApiError {
    message: string;
    code?: string;
    statusCode: number;
    details?: any;
}

// ============================================
// WEBSOCKET TYPES
// ============================================

export enum WebSocketEvent {
    CONNECT = 'connect',
    DISCONNECT = 'disconnect',
    METRIC_UPDATE = 'metric:update',
    DASHBOARD_UPDATE = 'dashboard:update',
    USER_ACTIVITY = 'user:activity',
    ERROR = 'error',
}

export interface WebSocketMessage<T = any> {
    event: WebSocketEvent | string;
    data: T;
    timestamp: number;
}

export interface MetricUpdate {
    metric: Metric;
    change?: number;
    percentChange?: number;
}

// ============================================
// FILTER & QUERY TYPES
// ============================================

export interface FilterOptions {
    search?: string;
    category?: MetricCategory;
    dateFrom?: Date;
    dateTo?: Date;
    userId?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}

export interface PaginationOptions {
    page?: number;
    limit?: number;
}

export interface QueryOptions extends FilterOptions, PaginationOptions { }

// ============================================
// UI STATE TYPES
// ============================================

export interface LoadingState {
    isLoading: boolean;
    error?: string;
}

export interface ToastNotification {
    id: string;
    type: 'success' | 'error' | 'warning' | 'info';
    message: string;
    duration?: number;
}

// ============================================
// D3 CHART TYPES
// ============================================

export interface D3Node {
    id: string;
    name: string;
    value?: number;
    group?: string;
    [key: string]: any;
}

export interface D3Link {
    source: string | D3Node;
    target: string | D3Node;
    value?: number;
    [key: string]: any;
}

export interface D3GraphData {
    nodes: D3Node[];
    links: D3Link[];
}

export interface SankeyNode extends D3Node {
    x0?: number;
    x1?: number;
    y0?: number;
    y1?: number;
}

export interface SankeyLink extends D3Link {
    width?: number;
    y0?: number;
    y1?: number;
}

export interface HeatmapData {
    date: Date;
    value: number;
    count?: number;
}

// ============================================
// FORM TYPES
// ============================================

export interface DashboardFormData {
    name: string;
    description?: string;
    isPublic: boolean;
}

export interface WidgetFormData {
    type: WidgetType;
    title: string;
    config: WidgetConfig;
    dataQuery: DataQuery;
}

// ============================================
// EXPORT TYPES
// ============================================

export { UserRole, UserStatus, WidgetType, MetricCategory, ActivityType };
