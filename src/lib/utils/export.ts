// Export Dashboard to Static HTML
// This utility allows exporting the current dashboard view to a static HTML file

export interface ExportOptions {
    filename?: string;
    includeStyles?: boolean;
    includeScripts?: boolean;
    title?: string;
}

export const exportDashboardToHTML = async (options: ExportOptions = {}) => {
    const {
        filename = 'dashboard-export.html',
        includeStyles = true,
        includeScripts = false,
        title = 'Dashboard Export',
    } = options;

    // Get current page HTML
    const htmlContent = document.documentElement.outerHTML;

    // Create a cleaned version for static export
    const staticHTML = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    ${includeStyles ? '<style>' + getAllStyles() + '</style>' : ''}
</head>
<body>
    ${getBodyContent()}
    ${includeScripts ? '<script>' + getScripts() + '</script>' : ''}
</body>
</html>
  `.trim();

    // Create blob and download
    const blob = new Blob([staticHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);

    return staticHTML;
};

const getAllStyles = (): string => {
    let styles = '';

    // Get all stylesheets
    const styleSheets = Array.from(document.styleSheets);

    styleSheets.forEach((sheet) => {
        try {
            const rules = Array.from(sheet.cssRules || []);
            rules.forEach((rule) => {
                styles += rule.cssText + '\n';
            });
        } catch (e) {
            // Cross-origin stylesheets might throw errors
            console.warn('Could not access stylesheet:', e);
        }
    });

    return styles;
};

const getBodyContent = (): string => {
    const body = document.body.cloneNode(true) as HTMLElement;

    // Remove interactive elements for static export
    const interactiveElements = body.querySelectorAll('button, input, select, textarea');
    interactiveElements.forEach((el) => {
        el.setAttribute('disabled', 'true');
    });

    return body.innerHTML;
};

const getScripts = (): string => {
    // Return minimal scripts for static functionality
    return `
    console.log('Dashboard exported on ${new Date().toISOString()}');
    // Add any static functionality here
  `;
};

// Export current dashboard state
export const exportDashboardState = () => {
    const state = {
        timestamp: new Date().toISOString(),
        user: localStorage.getItem('demoUser'),
        role: localStorage.getItem('demoRole'),
        url: window.location.href,
    };

    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'dashboard-state.json';
    link.click();
    URL.revokeObjectURL(url);
};

// Export dashboard as PDF (requires html2canvas and jspdf)
export const exportDashboardToPDF = async (filename = 'dashboard.pdf') => {
    try {
        // Dynamic import to avoid bundling if not used
        const html2canvas = (await import('html2canvas')).default;
        const jsPDF = (await import('jspdf')).jsPDF;

        const element = document.body;
        const canvas = await html2canvas(element, {
            scale: 2,
            logging: false,
            useCORS: true,
        });

        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF({
            orientation: 'portrait',
            unit: 'px',
            format: [canvas.width, canvas.height],
        });

        pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
        pdf.save(filename);
    } catch (error) {
        console.error('PDF export failed:', error);
        throw new Error('PDF export requires html2canvas and jspdf packages');
    }
};

// Export charts as images
export const exportChartAsImage = async (chartId: string, filename?: string) => {
    const chartElement = document.getElementById(chartId);
    if (!chartElement) {
        throw new Error(`Chart with id "${chartId}" not found`);
    }

    try {
        const html2canvas = (await import('html2canvas')).default;
        const canvas = await html2canvas(chartElement, {
            scale: 2,
            logging: false,
            backgroundColor: '#0a0a0a',
        });

        canvas.toBlob((blob) => {
            if (blob) {
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = filename || `${chartId}-export.png`;
                link.click();
                URL.revokeObjectURL(url);
            }
        });
    } catch (error) {
        console.error('Chart export failed:', error);
        throw new Error('Chart export requires html2canvas package');
    }
};
