// WebSocket Client Hook
'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { WebSocketEvent, WebSocketMessage } from '@/types';

interface UseWebSocketOptions {
    autoConnect?: boolean;
    reconnectionAttempts?: number;
    reconnectionDelay?: number;
}

interface UseWebSocketReturn {
    socket: Socket | null;
    isConnected: boolean;
    error: string | null;
    connect: () => void;
    disconnect: () => void;
    emit: (event: string, data: any) => void;
    subscribe: (event: string, callback: (data: any) => void) => () => void;
}

export function useWebSocket(
    token: string | null,
    options: UseWebSocketOptions = {}
): UseWebSocketReturn {
    const {
        autoConnect = true,
        reconnectionAttempts = 5,
        reconnectionDelay = 1000,
    } = options;

    const [isConnected, setIsConnected] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const socketRef = useRef<Socket | null>(null);

    const connect = useCallback(() => {
        if (!token) {
            setError('No authentication token provided');
            return;
        }

        if (socketRef.current?.connected) {
            return;
        }

        const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3000';

        const socket = io(wsUrl, {
            auth: { token },
            transports: ['websocket', 'polling'],
            reconnectionAttempts,
            reconnectionDelay,
        });

        socket.on('connect', () => {
            console.log('✅ WebSocket connected');
            setIsConnected(true);
            setError(null);
        });

        socket.on('disconnect', (reason) => {
            console.log('❌ WebSocket disconnected:', reason);
            setIsConnected(false);
        });

        socket.on('connect_error', (err) => {
            console.error('WebSocket connection error:', err.message);
            setError(err.message);
            setIsConnected(false);
        });

        socketRef.current = socket;
    }, [token, reconnectionAttempts, reconnectionDelay]);

    const disconnect = useCallback(() => {
        if (socketRef.current) {
            socketRef.current.disconnect();
            socketRef.current = null;
            setIsConnected(false);
        }
    }, []);

    const emit = useCallback((event: string, data: any) => {
        if (socketRef.current?.connected) {
            socketRef.current.emit(event, data);
        } else {
            console.warn('Cannot emit: WebSocket not connected');
        }
    }, []);

    const subscribe = useCallback((event: string, callback: (data: any) => void) => {
        if (!socketRef.current) {
            console.warn('Cannot subscribe: WebSocket not initialized');
            return () => { };
        }

        const handler = (message: WebSocketMessage) => {
            callback(message.data);
        };

        socketRef.current.on(event, handler);

        // Return unsubscribe function
        return () => {
            if (socketRef.current) {
                socketRef.current.off(event, handler);
            }
        };
    }, []);

    useEffect(() => {
        if (autoConnect && token) {
            connect();
        }

        return () => {
            disconnect();
        };
    }, [autoConnect, token, connect, disconnect]);

    return {
        socket: socketRef.current,
        isConnected,
        error,
        connect,
        disconnect,
        emit,
        subscribe,
    };
}

/**
 * Hook for subscribing to metric updates
 */
export function useMetricUpdates(
    token: string | null,
    category?: string,
    onUpdate?: (data: any) => void
) {
    const { isConnected, subscribe, emit } = useWebSocket(token);

    useEffect(() => {
        if (!isConnected) return;

        // Subscribe to metrics
        emit('subscribe:metrics', category);

        // Listen for updates
        const unsubscribe = subscribe(WebSocketEvent.METRIC_UPDATE, (data) => {
            onUpdate?.(data);
        });

        return () => {
            unsubscribe();
            emit('unsubscribe:metrics', category);
        };
    }, [isConnected, category, subscribe, emit, onUpdate]);

    return { isConnected };
}

/**
 * Hook for subscribing to dashboard updates
 */
export function useDashboardUpdates(
    token: string | null,
    dashboardId: string | null,
    onUpdate?: (data: any) => void
) {
    const { isConnected, subscribe, emit } = useWebSocket(token);

    useEffect(() => {
        if (!isConnected || !dashboardId) return;

        // Subscribe to dashboard
        emit('subscribe:dashboard', dashboardId);

        // Listen for updates
        const unsubscribe = subscribe(WebSocketEvent.DASHBOARD_UPDATE, (data) => {
            onUpdate?.(data);
        });

        return () => {
            unsubscribe();
            emit('unsubscribe:dashboard', dashboardId);
        };
    }, [isConnected, dashboardId, subscribe, emit, onUpdate]);

    return { isConnected };
}
