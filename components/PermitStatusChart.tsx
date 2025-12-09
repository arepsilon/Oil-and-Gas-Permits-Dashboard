'use client';

import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

import { Permit } from '@/data/permits';

ChartJS.register(ArcElement, Tooltip, Legend);

interface PermitStatusChartProps {
    permits: Permit[];
}

export default function PermitStatusChart({ permits }: PermitStatusChartProps) {
    const statusCounts = {
        Approved: 0,
        Drilling: 0,
        Pending: 0,
        Completed: 0
    };

    permits.forEach(p => {
        if (statusCounts[p.status as keyof typeof statusCounts] !== undefined) {
            statusCounts[p.status as keyof typeof statusCounts]++;
        }
    });

    const data = {
        labels: ['Approved', 'Drilling', 'Pending', 'Completed'],
        datasets: [{
            data: [statusCounts.Approved, statusCounts.Drilling, statusCounts.Pending, statusCounts.Completed],
            backgroundColor: ['#10b981', '#3b82f6', '#fbbf24', '#6b7280'],
            borderWidth: 0
        }]
    };

    const options = {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
            legend: {
                position: 'bottom' as const,
                labels: { color: '#1e293b', font: { size: 11 } }
            }
        }
    };

    return <Doughnut data={data} options={options} />;
}
