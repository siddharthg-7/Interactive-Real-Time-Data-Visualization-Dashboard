import { PrismaClient, UserRole, MetricCategory } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Starting database seed...');

    // Clear existing data
    await prisma.activityLog.deleteMany();
    await prisma.widget.deleteMany();
    await prisma.dashboard.deleteMany();
    await prisma.session.deleteMany();
    await prisma.event.deleteMany();
    await prisma.metric.deleteMany();
    await prisma.dailyMetric.deleteMany();
    await prisma.user.deleteMany();

    console.log('✅ Cleared existing data');

    // Create users
    const hashedPassword = await bcrypt.hash('Password@123', 10);

    const admin = await prisma.user.create({
        data: {
            email: 'admin@dashboard.com',
            passwordHash: hashedPassword,
            firstName: 'Admin',
            lastName: 'User',
            role: UserRole.ADMIN,
        },
    });

    const analyst = await prisma.user.create({
        data: {
            email: 'analyst@dashboard.com',
            passwordHash: hashedPassword,
            firstName: 'Data',
            lastName: 'Analyst',
            role: UserRole.ANALYST,
        },
    });

    const viewer = await prisma.user.create({
        data: {
            email: 'viewer@dashboard.com',
            passwordHash: hashedPassword,
            firstName: 'View',
            lastName: 'Only',
            role: UserRole.VIEWER,
        },
    });

    console.log('✅ Created users');

    // Create sample metrics (last 30 days)
    const now = new Date();
    const metrics = [];

    for (let i = 0; i < 30; i++) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);

        // Sales metrics
        metrics.push({
            name: 'Daily Revenue',
            category: MetricCategory.REVENUE,
            value: Math.random() * 10000 + 5000,
            unit: 'USD',
            timestamp: date,
        });

        // Traffic metrics
        metrics.push({
            name: 'Page Views',
            category: MetricCategory.TRAFFIC,
            value: Math.floor(Math.random() * 5000 + 1000),
            unit: 'count',
            timestamp: date,
        });

        // Performance metrics
        metrics.push({
            name: 'API Response Time',
            category: MetricCategory.PERFORMANCE,
            value: Math.random() * 200 + 50,
            unit: 'ms',
            timestamp: date,
        });

        // Engagement metrics
        metrics.push({
            name: 'Active Users',
            category: MetricCategory.ENGAGEMENT,
            value: Math.floor(Math.random() * 1000 + 200),
            unit: 'count',
            timestamp: date,
        });
    }

    await prisma.metric.createMany({ data: metrics });
    console.log('✅ Created sample metrics');

    // Create sample events
    const events = [];
    for (let i = 0; i < 100; i++) {
        const date = new Date(now);
        date.setHours(date.getHours() - i);

        events.push({
            eventType: 'user_action',
            eventName: ['login', 'view_dashboard', 'export_data', 'create_widget'][
                Math.floor(Math.random() * 4)
            ],
            userId: [admin.id, analyst.id, viewer.id][Math.floor(Math.random() * 3)],
            properties: {
                browser: 'Chrome',
                os: 'Windows',
            },
            timestamp: date,
        });
    }

    await prisma.event.createMany({ data: events });
    console.log('✅ Created sample events');

    // Create dashboards
    const salesDashboard = await prisma.dashboard.create({
        data: {
            name: 'Sales Analytics',
            description: 'Real-time sales performance metrics',
            userId: admin.id,
            isPublic: true,
            layout: {
                cols: 12,
                rowHeight: 100,
            },
            widgets: {
                create: [
                    {
                        type: 'LINE_CHART',
                        title: 'Revenue Trend',
                        config: {
                            xAxis: 'timestamp',
                            yAxis: 'value',
                            color: '#3b82f6',
                        },
                        dataQuery: {
                            metric: 'Daily Revenue',
                            timeRange: '30d',
                        },
                        position: { x: 0, y: 0, w: 6, h: 3 },
                    },
                    {
                        type: 'BAR_CHART',
                        title: 'Sales by Category',
                        config: {
                            orientation: 'vertical',
                            colors: ['#3b82f6', '#10b981', '#f59e0b'],
                        },
                        dataQuery: {
                            groupBy: 'category',
                            aggregate: 'sum',
                        },
                        position: { x: 6, y: 0, w: 6, h: 3 },
                    },
                    {
                        type: 'METRIC_CARD',
                        title: 'Total Revenue',
                        config: {
                            format: 'currency',
                            trend: true,
                        },
                        dataQuery: {
                            metric: 'Daily Revenue',
                            aggregate: 'sum',
                        },
                        position: { x: 0, y: 3, w: 3, h: 2 },
                    },
                ],
            },
        },
    });

    const trafficDashboard = await prisma.dashboard.create({
        data: {
            name: 'Traffic Analytics',
            description: 'Website traffic and user engagement',
            userId: analyst.id,
            isPublic: false,
            widgets: {
                create: [
                    {
                        type: 'AREA_CHART',
                        title: 'Page Views Over Time',
                        config: {
                            fill: true,
                            gradient: true,
                        },
                        dataQuery: {
                            metric: 'Page Views',
                            timeRange: '7d',
                        },
                        position: { x: 0, y: 0, w: 8, h: 3 },
                    },
                    {
                        type: 'PIE_CHART',
                        title: 'Traffic Sources',
                        config: {
                            showLabels: true,
                        },
                        dataQuery: {
                            groupBy: 'source',
                        },
                        position: { x: 8, y: 0, w: 4, h: 3 },
                    },
                ],
            },
        },
    });

    console.log('✅ Created dashboards with widgets');

    // Create activity logs
    await prisma.activityLog.createMany({
        data: [
            {
                userId: admin.id,
                action: 'CREATE',
                resource: 'dashboard',
                resourceId: salesDashboard.id,
                ipAddress: '192.168.1.1',
            },
            {
                userId: analyst.id,
                action: 'VIEW',
                resource: 'dashboard',
                resourceId: trafficDashboard.id,
                ipAddress: '192.168.1.2',
            },
        ],
    });

    console.log('✅ Created activity logs');

    console.log('\n🎉 Database seeded successfully!\n');
    console.log('Test Accounts:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Admin:    admin@dashboard.com    / Password@123');
    console.log('Analyst:  analyst@dashboard.com  / Password@123');
    console.log('Viewer:   viewer@dashboard.com   / Password@123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
}

main()
    .catch((e) => {
        console.error('❌ Error seeding database:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
