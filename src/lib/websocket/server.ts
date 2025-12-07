// WebSocket Server Implementation
import { Server as HTTPServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import { verifyToken } from '@/lib/auth/jwt';
import { WebSocketEvent, WebSocketMessage } from '@/types';

let io: SocketIOServer | null = null;

/**
 * Initialize WebSocket server
 */
export function initializeWebSocket(httpServer: HTTPServer): SocketIOServer {
    if (io) {
        return io;
    }

    io = new SocketIOServer(httpServer, {
        cors: {
            origin: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
            methods: ['GET', 'POST'],
            credentials: true,
        },
        transports: ['websocket', 'polling'],
    });

    // Authentication middleware
    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth.token || socket.handshake.query.token;

            if (!token) {
                return next(new Error('Authentication token required'));
            }

            const payload = await verifyToken(token as string);

            if (!payload) {
                return next(new Error('Invalid token'));
            }

            // Attach user data to socket
            socket.data.user = payload;
            next();
        } catch (error) {
            next(new Error('Authentication failed'));
        }
    });

    // Connection handler
    io.on('connection', (socket: Socket) => {
        const userId = socket.data.user?.userId;
        console.log(`✅ Client connected: ${socket.id} (User: ${userId})`);

        // Join user-specific room
        if (userId) {
            socket.join(`user:${userId}`);
        }

        // Handle subscription to dashboard updates
        socket.on('subscribe:dashboard', (dashboardId: string) => {
            socket.join(`dashboard:${dashboardId}`);
            console.log(`User ${userId} subscribed to dashboard ${dashboardId}`);
        });

        // Handle unsubscription
        socket.on('unsubscribe:dashboard', (dashboardId: string) => {
            socket.leave(`dashboard:${dashboardId}`);
            console.log(`User ${userId} unsubscribed from dashboard ${dashboardId}`);
        });

        // Handle metric subscription
        socket.on('subscribe:metrics', (category?: string) => {
            const room = category ? `metrics:${category}` : 'metrics:all';
            socket.join(room);
        });

        // Handle disconnection
        socket.on('disconnect', () => {
            console.log(`❌ Client disconnected: ${socket.id}`);
        });

        // Error handling
        socket.on('error', (error) => {
            console.error('Socket error:', error);
        });
    });

    console.log('🔌 WebSocket server initialized');
    return io;
}

/**
 * Get WebSocket server instance
 */
export function getWebSocketServer(): SocketIOServer | null {
    return io;
}

/**
 * Broadcast metric update to all connected clients
 */
export function broadcastMetricUpdate(data: any, category?: string): void {
    if (!io) return;

    const message: WebSocketMessage = {
        event: WebSocketEvent.METRIC_UPDATE,
        data,
        timestamp: Date.now(),
    };

    const room = category ? `metrics:${category}` : 'metrics:all';
    io.to(room).emit(WebSocketEvent.METRIC_UPDATE, message);
}

/**
 * Broadcast dashboard update to subscribed clients
 */
export function broadcastDashboardUpdate(dashboardId: string, data: any): void {
    if (!io) return;

    const message: WebSocketMessage = {
        event: WebSocketEvent.DASHBOARD_UPDATE,
        data,
        timestamp: Date.now(),
    };

    io.to(`dashboard:${dashboardId}`).emit(WebSocketEvent.DASHBOARD_UPDATE, message);
}

/**
 * Send message to specific user
 */
export function sendToUser(userId: string, event: string, data: any): void {
    if (!io) return;

    const message: WebSocketMessage = {
        event,
        data,
        timestamp: Date.now(),
    };

    io.to(`user:${userId}`).emit(event, message);
}

/**
 * Broadcast to all connected clients
 */
export function broadcastToAll(event: string, data: any): void {
    if (!io) return;

    const message: WebSocketMessage = {
        event,
        data,
        timestamp: Date.now(),
    };

    io.emit(event, message);
}

/**
 * Get connected clients count
 */
export async function getConnectedClientsCount(): Promise<number> {
    if (!io) return 0;
    const sockets = await io.fetchSockets();
    return sockets.length;
}
