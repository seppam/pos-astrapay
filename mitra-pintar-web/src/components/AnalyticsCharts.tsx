'use client';

import React, { useState } from 'react';
import { Sparkles, TrendingUp, BarChart2 } from 'lucide-react';
import { InventoryItem } from './InventoryForecast';

interface AnalyticsChartsProps {
  todayRevenue: number;
  inventoryItems: InventoryItem[];
}

export default function AnalyticsCharts({ todayRevenue, inventoryItems }: AnalyticsChartsProps) {
  // 7-day Revenue History (the 7th item is today's live revenue state)
  const days = ['29 Mei', '30 Mei', '31 Mei', '01 Jun', '02 Jun', '03 Jun', 'Hari Ini'];
  const baseRevenueHistory = [1150000, 1380000, 950000, 1550000, 1200000, 1420000];
  const revenueHistory = [...baseRevenueHistory, todayRevenue];

  // Hover states for line chart tooltip
  const [hoveredLineIndex, setHoveredLineIndex] = useState<number | null>(null);
  const [hoveredBarIndex, setHoveredBarIndex] = useState<number | null>(null);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(value);
  };

  // Math for Line Chart coordinates
  const svgWidth = 460;
  const svgHeight = 160;
  const paddingX = 40;
  const paddingY = 25;

  const minVal = Math.min(...revenueHistory) * 0.9;
  const maxVal = Math.max(...revenueHistory) * 1.1;
  const valRange = maxVal - minVal;

  const getCoordinates = () => {
    const points: { x: number; y: number }[] = [];
    const count = revenueHistory.length;
    const stepX = (svgWidth - paddingX * 2) / (count - 1);

    revenueHistory.forEach((val, i) => {
      const x = paddingX + i * stepX;
      // Invert Y axis for screen coordinates
      const y = svgHeight - paddingY - ((val - minVal) / valRange) * (svgHeight - paddingY * 2);
      points.push({ x, y });
    });
    return points;
  };

  const points = getCoordinates();

  // Create path data for line
  const pathD = points.reduce((acc, p, i) => {
    return i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
  }, '');

  // Create filled area path
  const areaD = points.length > 0 
    ? `${pathD} L ${points[points.length - 1].x} ${svgHeight - paddingY} L ${points[0].x} ${svgHeight - paddingY} Z`
    : '';

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* 1. Revenue Line Chart */}
      <div className="rounded-2xl border border-navy-accent/40 bg-navy-card p-6 shadow-lg relative">
        <div className="flex items-center justify-between border-b border-navy-accent/40 pb-4 mb-4">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-accent/15 text-emerald-accent border border-emerald-accent/20">
              <TrendingUp size={14} />
            </div>
            <h3 className="text-sm font-bold text-white">Tren Pendapatan 7 Hari Terakhir</h3>
          </div>
          <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
            Live Updates
          </span>
        </div>

        {/* Line Chart Area */}
        <div className="relative w-full h-[180px]">
          <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-full overflow-visible">
            <defs>
              {/* Glow Filter */}
              <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
              {/* Gradient for area fill */}
              <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Grid Lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio, index) => {
              const y = paddingY + ratio * (svgHeight - paddingY * 2);
              return (
                <line
                  key={index}
                  x1={paddingX}
                  y1={y}
                  x2={svgWidth - paddingX}
                  y2={y}
                  stroke="#1b264f"
                  strokeWidth="0.8"
                  strokeDasharray="4 4"
                />
              );
            })}

            {/* Area Fill */}
            {areaD && <path d={areaD} fill="url(#areaGrad)" />}

            {/* Line Path */}
            {pathD && (
              <path
                d={pathD}
                fill="none"
                stroke="#10b981"
                strokeWidth="2.5"
                filter="url(#glow)"
                className="transition-all duration-300"
              />
            )}

            {/* Vertical hovered indicator line */}
            {hoveredLineIndex !== null && (
              <line
                x1={points[hoveredLineIndex].x}
                y1={paddingY}
                x2={points[hoveredLineIndex].x}
                y2={svgHeight - paddingY}
                stroke="#3b82f6"
                strokeWidth="1"
                strokeDasharray="2 2"
              />
            )}

            {/* Data Dots */}
            {points.map((p, i) => (
              <circle
                key={i}
                cx={p.x}
                cy={p.y}
                r={hoveredLineIndex === i ? 6 : 4}
                fill={hoveredLineIndex === i ? '#3b82f6' : '#10b981'}
                stroke="#0a1128"
                strokeWidth="1.5"
                className="cursor-pointer transition-all duration-150"
                onMouseEnter={() => setHoveredLineIndex(i)}
                onMouseLeave={() => setHoveredLineIndex(null)}
              />
            ))}

            {/* X-Axis Labels */}
            {points.map((p, i) => (
              <text
                key={i}
                x={p.x}
                y={svgHeight - 8}
                fill="#94a3b8"
                fontSize="8"
                fontWeight="bold"
                textAnchor="middle"
              >
                {days[i]}
              </text>
            ))}
          </svg>

          {/* HTML Tooltip element rendered on top */}
          {hoveredLineIndex !== null && (
            <div
              className="absolute bg-navy-dark border border-navy-accent/80 rounded-xl p-2.5 shadow-2xl z-10 pointer-events-none text-[10px] space-y-0.5 animate-in fade-in duration-100"
              style={{
                left: `${(points[hoveredLineIndex].x / svgWidth) * 100}%`,
                top: `${(points[hoveredLineIndex].y / svgHeight) * 100 - 35}%`,
                transform: 'translate(-50%, -50%)',
              }}
            >
              <div className="font-semibold text-slate-400">{days[hoveredLineIndex]}</div>
              <div className="font-bold text-emerald-accent">
                {formatCurrency(revenueHistory[hoveredLineIndex])}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 2. Stock Levels Bar Chart */}
      <div className="rounded-2xl border border-navy-accent/40 bg-navy-card p-6 shadow-lg">
        <div className="flex items-center justify-between border-b border-navy-accent/40 pb-4 mb-4">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-accent/15 text-emerald-accent border border-emerald-accent/20">
              <BarChart2 size={14} />
            </div>
            <h3 className="text-sm font-bold text-white">Tingkat Ketersediaan Stok Produk</h3>
          </div>
          <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
            Realtime Stock
          </span>
        </div>

        {/* Bar Chart Area */}
        <div className="relative w-full h-[180px] flex items-end justify-around px-4 pb-8 pt-4">
          {inventoryItems.map((item, idx) => {
            const maxVal = 25;
            // Calculate height percentage
            const pct = Math.min(100, (item.stock / maxVal) * 100);
            
            // Choose color based on status
            let barColor = 'from-emerald-500 to-emerald-600 shadow-[0_0_12px_rgba(16,185,129,0.15)]';
            if (item.status === 'Kritis') {
              barColor = 'from-red-500 to-rose-600 shadow-[0_0_12px_rgba(239,68,68,0.15)]';
            } else if (item.status === 'Rendah') {
              barColor = 'from-amber-500 to-amber-600 shadow-[0_0_12px_rgba(245,158,11,0.15)]';
            }

            return (
              <div
                key={item.id}
                className="flex flex-col items-center flex-1 max-w-[80px] group relative"
                onMouseEnter={() => setHoveredBarIndex(idx)}
                onMouseLeave={() => setHoveredBarIndex(null)}
              >
                {/* Bar */}
                <div className="w-8 bg-navy-dark border border-navy-accent/30 rounded-t-lg h-28 flex items-end relative overflow-hidden">
                  <div
                    style={{ height: `${pct}%` }}
                    className={`w-full bg-gradient-to-t ${barColor} rounded-t-md transition-all duration-700 ease-out`}
                  />
                </div>

                {/* Y-Value Text on Hover */}
                {hoveredBarIndex === idx && (
                  <div className="absolute -top-6 bg-navy-dark border border-navy-accent/80 rounded-lg px-1.5 py-0.5 text-[9px] font-bold text-white pointer-events-none shadow-xl">
                    {item.stock} Pcs
                  </div>
                )}

                {/* X Label */}
                <div className="mt-3 text-[9px] font-bold text-slate-400 text-center truncate max-w-full px-1">
                  {item.id === 'bimoli' ? 'Bimoli 2L' : 'Beras 5kg'}
                </div>
              </div>
            );
          })}
          
          {/* Static products to populate the bar chart beautifully */}
          {[
            { id: 'gula', name: 'Gula Pasir', stock: 18, pct: 72, color: 'from-emerald-500 to-emerald-600' },
            { id: 'terigu', name: 'Terigu 1kg', stock: 12, pct: 48, color: 'from-emerald-500 to-emerald-600' }
          ].map((item, index) => {
            const globalIdx = inventoryItems.length + index;
            return (
              <div
                key={item.id}
                className="flex flex-col items-center flex-1 max-w-[80px] group relative"
                onMouseEnter={() => setHoveredBarIndex(globalIdx)}
                onMouseLeave={() => setHoveredBarIndex(null)}
              >
                {/* Bar */}
                <div className="w-8 bg-navy-dark border border-navy-accent/30 rounded-t-lg h-28 flex items-end relative overflow-hidden">
                  <div
                    style={{ height: `${item.pct}%` }}
                    className={`w-full bg-gradient-to-t ${item.color} rounded-t-md shadow-[0_0_12px_rgba(16,185,129,0.1)]`}
                  />
                </div>

                {/* Y-Value Text on Hover */}
                {hoveredBarIndex === globalIdx && (
                  <div className="absolute -top-6 bg-navy-dark border border-navy-accent/80 rounded-lg px-1.5 py-0.5 text-[9px] font-bold text-white pointer-events-none shadow-xl">
                    {item.stock} Pcs
                  </div>
                )}

                {/* X Label */}
                <div className="mt-3 text-[9px] font-bold text-slate-400 text-center truncate max-w-full px-1">
                  {item.name}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
