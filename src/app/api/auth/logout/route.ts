// Logout API Route
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import { ActivityType } from '@prisma/client';

export async function POST(request: NextRequest) {
    try {
        const userId = request.headers.get('x-user-id');

        if (userId) {
            // Log logout activity
            await prisma.activityLog.create({
                data: {
                    userId,
                    action: ActivityType.LOGOUT,
                    resource: 'auth',
                    ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
                    userAgent: request.headers.get('user-agent') || 'unknown',
                },
            });
        }

        const response = NextResponse.json({
            success: true,
            message: 'Logged out successfully',
        });

        // Clear cookie
        response.cookies.delete('token');

        return response;
    } catch (error) {
        console.error('Logout error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
