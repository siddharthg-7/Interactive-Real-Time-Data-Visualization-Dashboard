// Metrics API Route - GET (List with pagination and filtering)
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import { parseTimeRange } from '@/lib/utils';
import { MetricCategory } from '@prisma/client';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);

        // Pagination
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '50');
        const skip = (page - 1) * limit;

        // Filters
        const category = searchParams.get('category') as MetricCategory | null;
        const name = searchParams.get('name');
        const timeRange = searchParams.get('timeRange') || '7d';
        const sortBy = searchParams.get('sortBy') || 'timestamp';
        const sortOrder = searchParams.get('sortOrder') || 'desc';

        // Parse time range
        const { from, to } = parseTimeRange(timeRange);

        // Build where clause
        const where: any = {
            timestamp: {
                gte: from,
                lte: to,
            },
        };

        if (category) {
            where.category = category;
        }

        if (name) {
            where.name = {
                contains: name,
                mode: 'insensitive',
            };
        }

        // Get total count
        const total = await prisma.metric.count({ where });

        // Get metrics
        const metrics = await prisma.metric.findMany({
            where,
            skip,
            take: limit,
            orderBy: {
                [sortBy]: sortOrder,
            },
        });

        return NextResponse.json({
            success: true,
            data: metrics,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        console.error('Get metrics error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// POST - Create new metric (Admin/Analyst only)
export async function POST(request: NextRequest) {
    try {
        const userRole = request.headers.get('x-user-role');

        if (userRole !== 'ADMIN' && userRole !== 'ANALYST') {
            return NextResponse.json(
                { error: 'Forbidden' },
                { status: 403 }
            );
        }

        const body = await request.json();
        const { name, category, value, unit, metadata } = body;

        if (!name || !category || value === undefined) {
            return NextResponse.json(
                { error: 'Missing required fields' },
                { status: 400 }
            );
        }

        const metric = await prisma.metric.create({
            data: {
                name,
                category,
                value: parseFloat(value),
                unit,
                metadata,
            },
        });

        // Broadcast to WebSocket clients
        // This would be handled by the WebSocket server
        // broadcastMetricUpdate(metric, category);

        return NextResponse.json({
            success: true,
            data: metric,
            message: 'Metric created successfully',
        });
    } catch (error) {
        console.error('Create metric error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
