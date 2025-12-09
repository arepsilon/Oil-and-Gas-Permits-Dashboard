'use client';

import { useState, useMemo } from 'react';
import MapWrapper from '@/components/MapWrapper';
import PermitStatusChart from '@/components/PermitStatusChart';
import OperatorActivityChart from '@/components/OperatorActivityChart';
import { mockPermits, Permit } from '@/data/permits';

export default function Home() {
  const [basin, setBasin] = useState('Permian Basin');
  const [radius, setRadius] = useState('2 Miles');
  const [operator, setOperator] = useState('All Operators');
  const [status, setStatus] = useState('All Statuses');
  const [type, setType] = useState('All Types');
  const [distance, setDistance] = useState('All Distances');
  const [dateRange, setDateRange] = useState('Last 30 days');

  const filteredPermits = useMemo(() => {
    return mockPermits.filter(permit => {
      // Basin Filter
      if (basin !== 'All Basins' && permit.basin !== basin) return false;

      // Radius Filter (Map context - usually implies "within X miles of acreage")
      // For this mock, we'll treat it as a max distance filter if selected
      // Only apply radius filter if we are in Permian Basin context or if explicitly selected
      // AND if radius is not "All"
      if (radius !== 'All') {
        const radiusValue = parseInt(radius.split(' ')[0]);
        // If a specific non-Permian basin is selected, we might want to ignore radius 
        // unless the user explicitly wants to see if anything is within X miles (which would be nothing)
        // But for better UX, let's say: if Basin is NOT Permian and NOT All, ignore radius?
        // Or just rely on the user selecting "All" radius.
        // Let's go with: If Basin is specific and NOT Permian, ignore radius filter to show data.
        if (basin === 'Permian Basin' || basin === 'All Basins') {
          if (permit.distance > radiusValue) return false;
        }
      }

      // Operator Filter
      if (operator !== 'All Operators' && permit.operator !== operator) return false;

      // Status Filter
      if (status !== 'All Statuses' && permit.status !== status) return false;

      // Type Filter
      if (type !== 'All Types' && permit.type !== type) return false;

      // Distance Filter (Dropdown)
      if (distance === '< 1 mile' && permit.distance >= 1) return false;
      if (distance === '1-2 miles' && (permit.distance < 1 || permit.distance > 2)) return false;
      if (distance === '> 2 miles' && permit.distance <= 2) return false;

      // Date Range Filter (Mock logic)
      const issueDate = new Date(permit.issueDate);
      const today = new Date('2025-12-09'); // Fixed date for consistency with mock data
      const diffTime = Math.abs(today.getTime() - issueDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (dateRange === 'Last 30 days' && diffDays > 30) return false;
      if (dateRange === 'Last 60 days' && diffDays > 60) return false;
      if (dateRange === 'Last 90 days' && diffDays > 90) return false;
      // YTD logic omitted for brevity, assuming all mock data is recent enough or filtered out

      return true;
    });
  }, [basin, radius, operator, status, type, distance, dateRange]);

  // Metrics
  const activePermits = filteredPermits.length;
  const highPriority = filteredPermits.filter(p => p.priority === 'high').length;
  const drillingCount = filteredPermits.filter(p => p.status === 'Drilling').length;
  const horizontalCount = filteredPermits.filter(p => p.type === 'Horizontal').length;
  const directOffsets = filteredPermits.filter(p => p.distance < 1).length;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Offset Activity Dashboard</h1>
        <p className="text-slate-500">Monitor permit activity and competitor operations near your acreage</p>
      </div>

      {/* Filters */}
      <div className="card p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div>
            <label className="block text-xs text-slate-500 mb-1">Operator</label>
            <select
              className="w-full"
              value={operator}
              onChange={(e) => setOperator(e.target.value)}
            >
              <option>All Operators</option>
              <option>Pioneer Natural Resources</option>
              <option>ConocoPhillips</option>
              <option>Diamondback Energy</option>
              <option>EOG Resources</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Permit Status</label>
            <select
              className="w-full"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option>All Statuses</option>
              <option>Pending</option>
              <option>Approved</option>
              <option>Drilling</option>
              <option>Completed</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Well Type</label>
            <select
              className="w-full"
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              <option>All Types</option>
              <option>Horizontal</option>
              <option>Vertical</option>
              <option>Directional</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Distance</label>
            <select
              className="w-full"
              value={distance}
              onChange={(e) => setDistance(e.target.value)}
            >
              <option>All Distances</option>
              <option>&lt; 1 mile</option>
              <option>1-2 miles</option>
              <option>&gt; 2 miles</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Date Range</label>
            <select
              className="w-full"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
            >
              <option>Last 30 days</option>
              <option>Last 60 days</option>
              <option>Last 90 days</option>
              <option>YTD</option>
            </select>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="stat-card">
          <div className="text-sm opacity-90 mb-1">Active Permits</div>
          <div className="text-3xl font-bold">{activePermits}</div>
          <div className="text-xs opacity-75 mt-2">Filtered view</div>
        </div>
        <div className="stat-card warning">
          <div className="text-sm opacity-90 mb-1">High Priority</div>
          <div className="text-3xl font-bold">{highPriority}</div>
          <div className="text-xs opacity-75 mt-2">Requires attention</div>
        </div>
        <div className="stat-card success">
          <div className="text-sm opacity-90 mb-1">Drilling Activity</div>
          <div className="text-3xl font-bold">{drillingCount}</div>
          <div className="text-xs opacity-75 mt-2">{horizontalCount} horizontal wells</div>
        </div>
        <div className="stat-card danger">
          <div className="text-sm opacity-90 mb-1">Direct Offsets</div>
          <div className="text-3xl font-bold">{directOffsets}</div>
          <div className="text-xs opacity-75 mt-2">&lt; 1 mile</div>
        </div>
      </div>

      {/* Map and Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Map */}
        <div className="lg:col-span-2 card p-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-slate-900">Offset Activity Map</h2>
            <div className="flex gap-2">
              <select
                id="basinFilter"
                className="text-sm"
                value={basin}
                onChange={(e) => setBasin(e.target.value)}
              >
                <option>All Basins</option>
                <option>Permian Basin</option>
                <option>Eagle Ford</option>
                <option>DJ Basin</option>
              </select>
              <select
                id="radiusFilter"
                className="text-sm"
                value={radius}
                onChange={(e) => setRadius(e.target.value)}
              >
                <option>1 Mile</option>
                <option>2 Miles</option>
                <option>5 Miles</option>
                <option>All</option>
              </select>
            </div>
          </div>
          <div id="map" style={{ height: '500px' }}>
            <MapWrapper permits={filteredPermits} radius={radius === 'All' ? 9999 : parseInt(radius.split(' ')[0])} />
          </div>
          <div className="mt-3 flex gap-4 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <span className="proximity-indicator proximity-high"></span>
              <span>High Priority (&lt;1mi)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="proximity-indicator proximity-medium"></span>
              <span>Medium Priority (1-2mi)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="proximity-indicator proximity-low"></span>
              <span>Low Priority (&gt;2mi)</span>
            </div>
            <div className="flex items-center gap-2">
              <span style={{ display: 'inline-block', width: '12px', height: '12px', background: '#3b82f6', borderRadius: '2px' }}></span>
              <span>Your Acreage</span>
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="space-y-4">
          <div className="card p-4">
            <h3 className="text-lg font-semibold text-slate-900 mb-3">Permit Status</h3>
            <PermitStatusChart permits={filteredPermits} />
          </div>
          <div className="card p-4">
            <h3 className="text-lg font-semibold text-slate-900 mb-3">Operator Activity</h3>
            <OperatorActivityChart permits={filteredPermits} />
          </div>
        </div>
      </div>



      {/* Permits Table */}
      <div className="card p-4">
        <h2 className="text-xl font-semibold text-slate-900 mb-4">Recent Permit Activity</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="table-header">
                <th className="text-left p-3">Priority</th>
                <th className="text-left p-3">Permit #</th>
                <th className="text-left p-3">Operator</th>
                <th className="text-left p-3">Well Name</th>
                <th className="text-left p-3">Type</th>
                <th className="text-left p-3">Distance</th>
                <th className="text-left p-3">Status</th>
                <th className="text-left p-3">Issue Date</th>
                <th className="text-left p-3">Spud Date</th>
              </tr>
            </thead>
            <tbody className="text-slate-600">
              {filteredPermits.map((permit) => (
                <tr key={permit.id} className="table-row border-t border-slate-200">
                  <td className="p-3">
                    <span className={`proximity-indicator proximity-${permit.priority}`}></span>
                  </td>
                  <td className="p-3 font-mono text-xs">{permit.id}</td>
                  <td className="p-3">{permit.operator}</td>
                  <td className="p-3">{permit.well}</td>
                  <td className="p-3">{permit.type}</td>
                  <td className="p-3 font-semibold">{permit.distance} mi</td>
                  <td className="p-3">
                    <span className={`badge badge-${permit.status.toLowerCase()}`}>{permit.status}</span>
                  </td>
                  <td className="p-3">{permit.issueDate}</td>
                  <td className="p-3">{permit.spudDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-6 text-center text-sm text-slate-500">
        <p>Data updated: December 9, 2025 | Source: Railroad Commission of Texas</p>
      </div>
    </div>
  );
}
