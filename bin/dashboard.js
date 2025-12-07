#!/usr/bin/env node

/**
 * Dashboard CLI Tool
 * 
 * Commands:
 * - dashboard run [port]          Start the dashboard server
 * - dashboard build               Build for production
 * - dashboard export [format]     Export dashboard to HTML/PDF
 * - dashboard config              Show current configuration
 * - dashboard help                Show help information
 */

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const commands = {
    run: runDashboard,
    build: buildDashboard,
    export: exportDashboard,
    config: showConfig,
    help: showHelp,
};

function main() {
    const args = process.argv.slice(2);
    const command = args[0] || 'help';
    const commandFn = commands[command];

    if (!commandFn) {
        console.error(`❌ Unknown command: ${command}`);
        console.log('Run "dashboard help" for available commands');
        process.exit(1);
    }

    commandFn(args.slice(1));
}

function runDashboard(args) {
    const port = args[0] || '3000';

    console.log('🚀 Starting Dashboard...');
    console.log(`📍 Port: ${port}`);
    console.log(`🌐 URL: http://localhost:${port}`);
    console.log('');

    const env = { ...process.env, PORT: port };
    const child = spawn('npm', ['run', 'dev'], {
        stdio: 'inherit',
        shell: true,
        env,
    });

    child.on('error', (error) => {
        console.error('❌ Failed to start dashboard:', error.message);
        process.exit(1);
    });

    child.on('exit', (code) => {
        if (code !== 0) {
            console.error(`❌ Dashboard exited with code ${code}`);
            process.exit(code);
        }
    });
}

function buildDashboard(args) {
    console.log('🔨 Building Dashboard for production...');
    console.log('');

    const child = spawn('npm', ['run', 'build'], {
        stdio: 'inherit',
        shell: true,
    });

    child.on('error', (error) => {
        console.error('❌ Build failed:', error.message);
        process.exit(1);
    });

    child.on('exit', (code) => {
        if (code === 0) {
            console.log('');
            console.log('✅ Build completed successfully!');
            console.log('📦 Output: .next/');
            console.log('');
            console.log('To start production server:');
            console.log('  npm start');
        } else {
            console.error(`❌ Build failed with code ${code}`);
            process.exit(code);
        }
    });
}

function exportDashboard(args) {
    const format = args[0] || 'html';
    const output = args[1] || `dashboard-export.${format}`;

    console.log(`📤 Exporting dashboard to ${format.toUpperCase()}...`);
    console.log(`📁 Output: ${output}`);
    console.log('');
    console.log('⚠️  Note: Dashboard must be running for export');
    console.log('   Run "dashboard run" in another terminal first');
    console.log('');
    console.log('Then use the export button in the dashboard UI');
}

function showConfig(args) {
    console.log('⚙️  Dashboard Configuration');
    console.log('═'.repeat(50));
    console.log('');

    const envPath = path.join(process.cwd(), '.env.local');

    if (!fs.existsSync(envPath)) {
        console.log('❌ No .env.local file found');
        console.log('');
        console.log('Create .env.local with:');
        console.log('  cp .env.example .env.local');
        return;
    }

    const envContent = fs.readFileSync(envPath, 'utf-8');
    const lines = envContent.split('\n').filter(line =>
        line.trim() && !line.startsWith('#')
    );

    lines.forEach(line => {
        const [key, value] = line.split('=');
        if (key && value) {
            // Mask sensitive values
            const maskedValue = key.includes('SECRET') || key.includes('KEY') || key.includes('PASSWORD')
                ? '***' + value.slice(-4)
                : value;
            console.log(`  ${key.trim()}: ${maskedValue.trim()}`);
        }
    });

    console.log('');
    console.log('📝 Configuration file: .env.local');
}

function showHelp() {
    console.log('');
    console.log('📊 Dashboard CLI Tool');
    console.log('═'.repeat(50));
    console.log('');
    console.log('Usage:');
    console.log('  dashboard <command> [options]');
    console.log('');
    console.log('Commands:');
    console.log('  run [port]          Start the development server');
    console.log('                      Default port: 3000');
    console.log('');
    console.log('  build               Build for production');
    console.log('');
    console.log('  export [format]     Export dashboard');
    console.log('                      Formats: html, pdf');
    console.log('');
    console.log('  config              Show current configuration');
    console.log('');
    console.log('  help                Show this help message');
    console.log('');
    console.log('Examples:');
    console.log('  dashboard run                  # Start on port 3000');
    console.log('  dashboard run 8080             # Start on port 8080');
    console.log('  dashboard build                # Build for production');
    console.log('  dashboard export html          # Export to HTML');
    console.log('  dashboard config               # Show configuration');
    console.log('');
    console.log('Documentation:');
    console.log('  README.md');
    console.log('  QUICKSTART.md');
    console.log('  docs/');
    console.log('');
}

// Run CLI
main();
