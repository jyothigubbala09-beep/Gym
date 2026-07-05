// src/lib/qr.tsx
import React from 'react';

interface QRCodeProps {
  value: string;
  size?: number;
  className?: string;
  fgColor?: string;
  bgColor?: string;
}

export const QRCode: React.FC<QRCodeProps> = ({
  value,
  size = 120,
  className = '',
  fgColor = '#d4af37', // Gold
  bgColor = '#09090b', // Zinc-950
}) => {
  // Simple deterministic hash function to generate random-looking but consistent cells
  const getHash = (str: string, x: number, y: number): number => {
    let hash = 0;
    const combined = str + x.toString() + y.toString();
    for (let i = 0; i < combined.length; i++) {
      hash = (hash << 5) - hash + combined.charCodeAt(i);
      hash |= 0; // Convert to 32bit integer
    }
    return Math.abs(hash);
  };

  const gridSize = 21; // 21x21 grid (QR version 1 size)
  const cellSize = 100 / gridSize;
  const paths: string[] = [];

  // Function to check if a coordinate is inside a finder pattern
  const isFinderPattern = (x: number, y: number): boolean => {
    // Top-Left finder: (0,0) to (6,6)
    if (x >= 0 && x <= 6 && y >= 0 && y <= 6) return true;
    // Top-Right finder: (14,0) to (20,6)
    if (x >= 14 && x <= 20 && y >= 0 && y <= 6) return true;
    // Bottom-Left finder: (0,14) to (6,20)
    if (x >= 0 && x <= 6 && y >= 14 && y <= 20) return true;
    return false;
  };

  // Draw finder patterns manually to make them look authentic
  const drawFinderPattern = (offsetX: number, offsetY: number) => {
    // Outer 7x7 square
    paths.push(`M ${offsetX * cellSize} ${offsetY * cellSize} h ${7 * cellSize} v ${7 * cellSize} h ${-7 * cellSize} z`);
    // Inner 5x5 white square (acting as a cutout by drawing inverse, but simpler to just draw black 3x3 in center)
    // We will draw the white cutout by layering or just drawing the inner 3x3
    // For SVG paths, we can do an outer block and an inner cutout. 
    // Here we can draw:
    // 1. Outer 7x7 solid block:
    paths.push(`M ${offsetX * cellSize} ${offsetY * cellSize} h ${7 * cellSize} v ${7 * cellSize} h ${-7 * cellSize} Z`);
    // 2. White ring cutout (we don't draw it, it's just bg, but we must make sure the 7x7 has a hole or we draw the hole as background)
    // To make it look perfect, let's draw:
    // - Outer border (7x7 outline):
    // - Inner solid square (3x3):
  };

  // Generate grid cells
  const cells: React.ReactNode[] = [];

  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      // Finder Patterns
      const isTLFinder = x >= 0 && x <= 6 && y >= 0 && y <= 6;
      const isTRFinder = x >= 14 && x <= 20 && y >= 0 && y <= 6;
      const isBLFinder = x >= 0 && x <= 6 && y >= 14 && y <= 20;

      if (isTLFinder || isTRFinder || isBLFinder) {
        // Determine offset for finder coordinates
        const fx = isTRFinder ? x - 14 : x;
        const fy = isBLFinder ? y - 14 : y;
        
        // Draw the finder: outer 7x7 frame (1 cell thick) and inner 3x3 solid block
        const isOuterFrame = fx === 0 || fx === 6 || fy === 0 || fy === 6;
        const isInnerBlock = fx >= 2 && fx <= 4 && fy >= 2 && fy <= 4;
        
        if (isOuterFrame || isInnerBlock) {
          cells.push(
            <rect
              key={`f-${x}-${y}`}
              x={`${x * cellSize}%`}
              y={`${y * cellSize}%`}
              width={`${cellSize}%`}
              height={`${cellSize}%`}
              fill={fgColor}
            />
          );
        }
      } else {
        // Regular cells: hash-based probability (approx 50% density)
        const hash = getHash(value, x, y);
        // Add timing patterns (dots at y=6 and x=6)
        const isTimingPattern = (y === 6 && x % 2 === 0) || (x === 6 && y % 2 === 0);
        const isActive = isTimingPattern || (hash % 2 === 0);

        if (isActive) {
          cells.push(
            <rect
              key={`c-${x}-${y}`}
              x={`${x * cellSize}%`}
              y={`${y * cellSize}%`}
              width={`${cellSize}%`}
              height={`${cellSize}%`}
              fill={fgColor}
            />
          );
        }
      }
    }
  }

  return (
    <div 
      className={`relative inline-flex items-center justify-center p-2 rounded-lg ${className}`}
      style={{ 
        width: size, 
        height: size, 
        backgroundColor: bgColor,
        border: `1px solid rgba(212, 175, 55, 0.15)`
      }}
    >
      <svg 
        width="100%" 
        height="100%" 
        viewBox="0 0 100 100" 
        className="w-full h-full"
      >
        {cells}
      </svg>
      {/* Optional tiny logo in the center */}
      <div 
        className="absolute w-1/5 h-1/5 flex items-center justify-center rounded-sm bg-zinc-950 border border-yellow-500/30 text-[5px] font-bold text-yellow-500 font-sans tracking-tighter"
        style={{ fontSize: size * 0.04 }}
      >
        GCG
      </div>
    </div>
  );
};
