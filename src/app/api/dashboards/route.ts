// Dashboards API Route
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import { z } from 'zod';
import { ActivityType } from '@prisma/client';

const dashboardSchema = z.object({
    name: z.string().min(1, 'Name is required'),
    description: z.string().optional(),
    isPublic: z.boolean().default(false),
    layout: z.any().optional(),
    config: z.any().optional(),
});

// GET - List user dashboards
export async function GET(request: NextRequest) {
    try {
        const userId = request.headers.get('x-user-id');
        const userRole = request.headers.get('x-user-role');
        const { searchParams } = new URL(request.url);

        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '20');
        const skip = (page - 1) * limit;

        // Build where clause
        const where: any = {};

        // Non-admin users can only see their own dashboards or public ones
        if (userRole !== 'ADMIN') {
            where.OR = [
                { userId },
                { isPublic: true },
            ];
        }

        const [dashboards, total] = await Promise.all([
            prisma.dashboard.findMany({
                where,
                skip,
                take: limit,
                include: {
                    user: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            email: true,
                        },
                    },
                    widgets: {
                        select: {
                            id: true,
                            type: true,
                            title: true,
                        },
                    },
                },
                orderBy: {
                    updatedAt: 'desc',
                },
            }),
            prisma.dashboard.count({ where }),
        ]);

        return NextResponse.json({
            success: true,
            data: dashboards,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        console.error('Get dashboards error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// POST - Create dashboard
export async function POST(request: NextRequest) {
    try {
        const userId = request.headers.get('x-user-id');
        const userRole = request.headers.get('x-user-role');

        if (!userId) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        // Check permissions
        if (userRole === 'VIEWER') {
            return NextResponse.json(
                { error: 'Viewers cannot create dashboards' },
                { status: 403 }
            );
        }

        const body = await request.json();
        const validation = dashboardSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                { error: validation.error.errors[0].message },
                { status: 400 }
            );
        }

        const dashboard = await prisma.dashboard.create({
            data: {
                ...validation.data,
                userId,
            },
            include: {
                widgets: true,
            },
        });

        // Log activity
        await prisma.activityLog.create({
            data: {
                userId,
                action: ActivityType.CREATE,
                resource: 'dashboard',
                resourceId: dashboard.id,
            },
        });

        return NextResponse.json({
            success: true,
            data: dashboard,
            message: 'Dashboard created successfully',
        });
    } catch (error) {
        console.error('Create dashboard error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
