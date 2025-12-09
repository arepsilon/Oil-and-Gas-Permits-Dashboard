'use client';

import dynamic from 'next/dynamic';
import { Permit } from '@/data/permits';

const DashboardMap = dynamic(() => import('./DashboardMap'), { ssr: false });

interface MapWrapperProps {
    permits: Permit[];
    radius: number;
}

export default function MapWrapper({ permits, radius }: MapWrapperProps) {
    // @ts-ignore
    return <DashboardMap permits={permits} radius={radius} />;
}
