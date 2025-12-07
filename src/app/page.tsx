'use client';

import { useRouter } from 'next/navigation';
import { BarChart3, Shield, Eye, TrendingUp } from 'lucide-react';

export default function HomePage() {
    const router = useRouter();

    const handleRoleSelect = (role: 'ADMIN' | 'ANALYST' | 'VIEWER') => {
        // Store selected role in localStorage for demo mode
        localStorage.setItem('demoRole', role);
        localStorage.setItem('demoUser', JSON.stringify({
            id: `demo-${role.toLowerCase()}`,
            email: `${role.toLowerCase()}@dashboard.com`,
            firstName: role.charAt(0) + role.slice(1).toLowerCase(),
            lastName: 'User',
            role: role,
            status: 'ACTIVE'
        }));

        // Redirect to dashboard
        router.push('/dashboard');
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-dark-950 via-dark-900 to-dark-950">
            {/* Header */}
            <nav className="glass border-b border-white/10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center space-x-2">
                            <BarChart3 className="w-8 h-8 text-primary-500" />
                            <span className="text-xl font-bold gradient-text">
                                RealTime Dashboard
                            </span>
                        </div>
                        <div className="flex items-center space-x-2">
                            <div className="px-3 py-1 bg-primary-500/10 border border-primary-500/20 rounded-lg">
                                <span className="text-xs text-primary-400 font-medium">DEMO MODE</span>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
                <div className="text-center mb-16">
                    <h1 className="text-5xl md:text-7xl font-bold mb-6 animate-fade-in">
                        <span className="gradient-text">Real-Time Analytics</span>
                        <br />
                        <span className="text-white">Made Simple</span>
                    </h1>
                    <p className="text-xl text-dark-300 mb-8 max-w-3xl mx-auto animate-slide-up">
                        Production-grade data visualization platform with live streaming,
                        advanced charts, and enterprise security. Choose your role to explore.
                    </p>
                </div>

                {/* Role Selection Cards */}
                <div className="max-w-4xl mx-auto">
                    <h2 className="text-2xl font-bold text-center mb-8 text-white">
                        Select Your Role to Continue
                    </h2>

                    <div className="grid md:grid-cols-3 gap-6">
                        {/* Admin Card */}
                        <button
                            onClick={() => handleRoleSelect('ADMIN')}
                            className="card card-hover group text-left transition-all duration-300 hover:scale-105 hover:shadow-glow"
                        >
                            <div className="flex flex-col items-center text-center space-y-4">
                                <div className="w-16 h-16 bg-error-500/10 rounded-full flex items-center justify-center group-hover:bg-error-500/20 transition-colors">
                                    <Shield className="w-8 h-8 text-error-500" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold mb-2 text-white">Admin</h3>
                                    <p className="text-sm text-dark-400 mb-4">
                                        Full system access with all permissions
                                    </p>
                                </div>
                                <div className="space-y-2 text-xs text-dark-500 w-full">
                                    <div className="flex items-center justify-center space-x-2">
                                        <div className="w-2 h-2 bg-success-500 rounded-full"></div>
                                        <span>Create & Delete</span>
                                    </div>
                                    <div className="flex items-center justify-center space-x-2">
                                        <div className="w-2 h-2 bg-success-500 rounded-full"></div>
                                        <span>Manage Users</span>
                                    </div>
                                    <div className="flex items-center justify-center space-x-2">
                                        <div className="w-2 h-2 bg-success-500 rounded-full"></div>
                                        <span>Full Analytics</span>
                                    </div>
                                </div>
                                <div className="pt-4 w-full">
                                    <div className="btn-primary w-full text-center">
                                        Enter as Admin
                                    </div>
                                </div>
                            </div>
                        </button>

                        {/* Analyst Card */}
                        <button
                            onClick={() => handleRoleSelect('ANALYST')}
                            className="card card-hover group text-left transition-all duration-300 hover:scale-105 hover:shadow-glow"
                        >
                            <div className="flex flex-col items-center text-center space-y-4">
                                <div className="w-16 h-16 bg-primary-500/10 rounded-full flex items-center justify-center group-hover:bg-primary-500/20 transition-colors">
                                    <TrendingUp className="w-8 h-8 text-primary-500" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold mb-2 text-white">Analyst</h3>
                                    <p className="text-sm text-dark-400 mb-4">
                                        Create dashboards and analyze data
                                    </p>
                                </div>
                                <div className="space-y-2 text-xs text-dark-500 w-full">
                                    <div className="flex items-center justify-center space-x-2">
                                        <div className="w-2 h-2 bg-success-500 rounded-full"></div>
                                        <span>Create Dashboards</span>
                                    </div>
                                    <div className="flex items-center justify-center space-x-2">
                                        <div className="w-2 h-2 bg-success-500 rounded-full"></div>
                                        <span>Add Metrics</span>
                                    </div>
                                    <div className="flex items-center justify-center space-x-2">
                                        <div className="w-2 h-2 bg-warning-500 rounded-full"></div>
                                        <span>View Only Users</span>
                                    </div>
                                </div>
                                <div className="pt-4 w-full">
                                    <div className="btn-primary w-full text-center">
                                        Enter as Analyst
                                    </div>
                                </div>
                            </div>
                        </button>

                        {/* Viewer Card */}
                        <button
                            onClick={() => handleRoleSelect('VIEWER')}
                            className="card card-hover group text-left transition-all duration-300 hover:scale-105 hover:shadow-glow"
                        >
                            <div className="flex flex-col items-center text-center space-y-4">
                                <div className="w-16 h-16 bg-success-500/10 rounded-full flex items-center justify-center group-hover:bg-success-500/20 transition-colors">
                                    <Eye className="w-8 h-8 text-success-500" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold mb-2 text-white">Viewer</h3>
                                    <p className="text-sm text-dark-400 mb-4">
                                        Read-only access to dashboards
                                    </p>
                                </div>
                                <div className="space-y-2 text-xs text-dark-500 w-full">
                                    <div className="flex items-center justify-center space-x-2">
                                        <div className="w-2 h-2 bg-success-500 rounded-full"></div>
                                        <span>View Dashboards</span>
                                    </div>
                                    <div className="flex items-center justify-center space-x-2">
                                        <div className="w-2 h-2 bg-success-500 rounded-full"></div>
                                        <span>View Metrics</span>
                                    </div>
                                    <div className="flex items-center justify-center space-x-2">
                                        <div className="w-2 h-2 bg-error-500 rounded-full"></div>
                                        <span>No Edit Access</span>
                                    </div>
                                </div>
                                <div className="pt-4 w-full">
                                    <div className="btn-primary w-full text-center">
                                        Enter as Viewer
                                    </div>
                                </div>
                            </div>
                        </button>
                    </div>
                </div>

                {/* Features Grid */}
                <div className="grid md:grid-cols-4 gap-6 mt-20">
                    <div className="card-hover text-center animate-scale-in">
                        <div className="text-4xl font-bold gradient-text mb-2">99.9%</div>
                        <div className="text-dark-400">Uptime Guarantee</div>
                    </div>
                    <div className="card-hover text-center animate-scale-in animation-delay-100">
                        <div className="text-4xl font-bold gradient-text mb-2">&lt;50ms</div>
                        <div className="text-dark-400">WebSocket Latency</div>
                    </div>
                    <div className="card-hover text-center animate-scale-in animation-delay-200">
                        <div className="text-4xl font-bold gradient-text mb-2">95+</div>
                        <div className="text-dark-400">Lighthouse Score</div>
                    </div>
                    <div className="card-hover text-center animate-scale-in animation-delay-300">
                        <div className="text-4xl font-bold gradient-text mb-2">100%</div>
                        <div className="text-dark-400">TypeScript</div>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <footer className="border-t border-white/10 mt-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="text-center text-dark-400 text-sm">
                        © 2024 RealTime Dashboard. Built with Next.js, TypeScript, and D3.js
                    </div>
                </div>
            </footer>
        </div>
    );
}
