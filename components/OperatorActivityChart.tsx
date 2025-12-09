'use client';

import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';

import { Permit } from '@/data/permits';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

interface OperatorActivityChartProps {
    permits: Permit[];
}

export default function OperatorActivityChart({ permits }: OperatorActivityChartProps) {
    const operatorCounts: { [key: string]: number } = {};
    permits.forEach(p => {
        operatorCounts[p.operator] = (operatorCounts[p.operator] || 0) + 1;
    });

    const sortedOperators = Object.entries(operatorCounts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5);

    const data = {
        labels: sortedOperators.map(([op]) => op),
        datasets: [{
            label: 'Permits',
            data: sortedOperators.map(([, count]) => count),
            backgroundColor: '#3b82f6',
            borderRadius: 4
        }]
    };

    const options = {
        responsive: true,
        maintainAspectRatio: true,
        scales: {
            y: {
                beginAtZero: true,
                ticks: { color: '#64748b', font: { size: 10 } },
                grid: { color: '#e2e8f0' }
            },
            x: {
                ticks: { color: '#64748b', font: { size: 10 } },
                grid: { display: false }
            }
        },
        plugins: {
            legend: { display: false }
        }
    };


    return <Bar data={data} options={options} />;
}
