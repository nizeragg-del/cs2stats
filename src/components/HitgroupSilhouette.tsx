'use client';

import React from 'react';

interface HitgroupSilhouetteProps {
    hits: {
        head: number;
        chest: number;
        stomach: number;
        arms: number;
        legs: number;
    };
    size?: number;
}

export default function HitgroupSilhouette({ hits, size = 60 }: HitgroupSilhouetteProps) {
    const total = Object.values(hits).reduce((a, b) => a + b, 0) || 1;
    const maxHits = Math.max(...Object.values(hits)) || 1;

    // Function to calculate opacity/color intensity based on RELATIVE dominance (Heatmap)
    const getColor = (hitValue: number) => {
        if (hitValue === 0) return 'rgba(30, 41, 59, 0.5)'; // Default dark slate

        // Calculate intensity relative to the body part with MOST hits
        // This ensures the "hotspot" is always 100% visible, and others scale down relative to it.
        const intensity = hitValue / maxHits;

        // Min opacity 0.3 (so even 1 hit is visible) scaling to 1.0
        return `rgba(59, 130, 246, ${0.3 + (intensity * 0.7)})`;
    };

    const getStroke = (hitValue: number) => {
        return hitValue > 0 ? 'var(--primary)' : 'rgba(255,255,255,0.05)';
    };

    return (
        <div style={{ width: size, height: size * 1.5, position: 'relative' }}>
            <svg viewBox="0 0 100 150" width="100%" height="100%">
                {/* Head */}
                <circle
                    cx="50" cy="20" r="12"
                    fill={getColor(hits.head)}
                    stroke={getStroke(hits.head)}
                    strokeWidth="1"
                />

                {/* Chest/Upper Body */}
                <path
                    d="M30 40 Q50 35 70 40 L75 70 Q50 75 25 70 Z"
                    fill={getColor(hits.chest)}
                    stroke={getStroke(hits.chest)}
                    strokeWidth="1"
                />

                {/* Stomach/Lower Body */}
                <path
                    d="M25 72 Q50 77 75 72 L70 95 Q50 100 30 95 Z"
                    fill={getColor(hits.stomach)}
                    stroke={getStroke(hits.stomach)}
                    strokeWidth="1"
                />

                {/* Left Arm */}
                <path
                    d="M28 42 L10 70 L20 75 L30 50 Z"
                    fill={getColor(hits.arms)}
                    stroke={getStroke(hits.arms)}
                    strokeWidth="1"
                />

                {/* Right Arm */}
                <path
                    d="M72 42 L90 70 L80 75 L70 50 Z"
                    fill={getColor(hits.arms)}
                    stroke={getStroke(hits.arms)}
                    strokeWidth="1"
                />

                {/* Left Leg */}
                <path
                    d="M32 97 L25 145 L42 145 L45 100 Z"
                    fill={getColor(hits.legs)}
                    stroke={getStroke(hits.legs)}
                    strokeWidth="1"
                />

                {/* Right Leg */}
                <path
                    d="M68 97 L75 145 L58 145 L55 100 Z"
                    fill={getColor(hits.legs)}
                    stroke={getStroke(hits.legs)}
                    strokeWidth="1"
                />
            </svg>
        </div>
    );
}
