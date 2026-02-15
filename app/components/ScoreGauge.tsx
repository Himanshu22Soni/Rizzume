/**
 * ScoreGauge Component
 *
 * Purpose: Display resume score as an animated semicircular progress gauge
 * Location: Summary component on resume detail page
 *
 * What it does:
 * - Shows overall score (0-100) visually as a semicircle fill
 * - Animates from empty to filled based on score
 * - Uses gradient color (purple to red) for visual appeal
 * - Displays numeric score in center
 *
 * Why custom component?: Standard progress bars aren't visually interesting
 * Technical complexity?: Requires SVG path length calculation and dash animation
 *
 * Animation approach:
 * - Uses SVG stroke-dasharray for animation
 * - SVG paths are "drawn" by offsetting dashes
 * - No CSS keyframes needed, all SVG-based
 */

import { useEffect, useRef, useState } from "react";

/**
 * ScoreGauge Component
 *
 * Props:
 * - score: Numeric score from 0-100 (default: 75)
 *
 * What it does:
 * - Calculates percentage from score
 * - Measures SVG path length
 * - Animates stroke-dashoffset to show progress
 * - Displays score/100 in center
 *
 * How it works:
 * 1. Render two SVG arcs (background gray, foreground gradient)
 * 2. Measure total path length using getTotalLength()
 * 3. Use strokeDasharray = pathLength to create empty stroke
 * 4. Use strokeDashoffset = pathLength * (1 - percentage) to animate fill
 *
 * Why complex?: SVG path animation requires knowing exact path length
 * Why strokeDashoffset?: Creates "drawing" effect by revealing path progressively
 */
const ScoreGauge = ({ score = 75 }: { score: number }) => {
  // State to store total SVG path length
  // Why needed?: SVG path length must be calculated at render time
  // Initial 0: Updated after component mounts and SVG is rendered
  const [pathLength, setPathLength] = useState(0);

  // Ref to access SVG path element directly
  // Why ref?: Need to call getTotalLength() on actual DOM element
  const pathRef = useRef<SVGPathElement>(null);

  // Convert score (0-100) to percentage (0-1) for calculation
  // Why 0-1 format?: Simplifies math for stroke-dashoffset calculation
  const percentage = score / 100;

  // Effect hook: Run once after component mounts
  // Why useEffect?: Need to wait for SVG to render before measuring
  // Dependencies: [] = run only once on mount
  useEffect(() => {
    // Check if ref is pointing to actual element
    if (pathRef.current) {
      // getTotalLength(): Native SVG method returning path length in units
      // Why measure?: Each path has different length, need exact value for animation
      // Example: This semicircle path = ~251 units approximately
      setPathLength(pathRef.current.getTotalLength());
    }
  }, []);

  return (
    // Container with flexbox centering
    // Why flex items-center?: Ensures gauge is centered horizontally
    <div className="flex flex-col items-center">
      {/* Relative positioning container for score text overlay */}
      {/* w-40 h-20: Width 160px, Height 80px */}
      {/* relative: Allows absolute positioning of children for text overlay */}
      <div className="relative w-40 h-20">
        {/* SVG element: Vector graphics for perfect gauge rendering */}
        {/* viewBox="0 0 100 50": Coordinate system 100 units wide, 50 units tall */}
        {/* This creates a semicircle that fits in these bounds */}
        <svg viewBox="0 0 100 50" className="w-full h-full">
          {/* SVG Definitions: Reusable elements like gradients */}
          <defs>
            {/* Linear gradient from purple to red */}
            {/* id: Used as reference in stroke="url(#gaugeGradient)" */}
            {/* x1/y1/x2/y2: Define gradient direction (left to right) */}
            {/* Why gradient?: More visually interesting than solid color */}
            <linearGradient
              id="gaugeGradient"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              {/* Stop 1: Purple color at 0% (left side) */}
              <stop offset="0%" stopColor="#a78bfa" />
              {/* Stop 2: Red color at 100% (right side) */}
              <stop offset="100%" stopColor="#fca5a5" />
            </linearGradient>
          </defs>

          {/* Background arc (gray) - always visible, full length */}
          {/* d="M10,50 A40,40 0 0,1 90,50": SVG path command */}
          {/*   M10,50 = Move to (10, 50) */}
          {/*   A40,40 0 0,1 90,50 = Arc with radius 40, sweep from (10,50) to (90,50) */}
          {/*   This creates a semicircle in the SVG viewBox */}
          {/* fill="none": No fill, only stroke */}
          {/* stroke="#e5e7eb": Light gray color */}
          {/* strokeWidth="10": Thick stroke (10 units) */}
          {/* strokeLinecap="round": Rounded line endings for smooth appearance */}
          {/* Why background arc?: Shows full possible range, context for progress */}
          <path
            d="M10,50 A40,40 0 0,1 90,50"
            fill="none"
            stroke="#e5e7eb"
            strokeWidth="10"
            strokeLinecap="round"
          />

          {/* Foreground arc (colored) - animated to show progress */}
          {/* Same path as background, but with gradient color */}
          {/* ref={pathRef}: React ref to measure this path's length */}
          {/* stroke="url(#gaugeGradient)": Uses gradient defined above */}
          {/* strokeDasharray={pathLength}: Sets dash pattern to full path length */}
          {/*   When dash = path length, entire path is "on", nothing is "off" */}
          {/* strokeDashoffset={pathLength * (1 - percentage)}: Shifts dashes to animate */}
          {/*   offset=0: Full path visible (score 100) */}
          {/*   offset=pathLength: Full path hidden (score 0) */}
          {/*   offset=pathLength*0.5: Half path visible (score 50) */}
          {/* Why strokeDasharray animation?: */}
          {/*   - Creates smooth "drawing" effect as dashes reveal path */}
          {/*   - No CSS animation needed, pure SVG */}
          {/*   - CPU efficient compared to transform animations */}
          <path
            ref={pathRef}
            d="M10,50 A40,40 0 0,1 90,50"
            fill="none"
            stroke="url(#gaugeGradient)"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={pathLength}
            strokeDashoffset={pathLength * (1 - percentage)}
          />
        </svg>

        {/* Score text overlay - positioned absolutely over SVG */}
        {/* inset-0: Sets top/right/bottom/left to 0, fills entire container */}
        {/* flex flex-col items-center justify-center: Centers text both ways */}
        {/* pt-2: Small top padding for visual balance */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-2">
          {/* Score display: "75/100" format */}
          {/* text-xl: Large font size */}
          {/* font-semibold: Bold but not as heavy as font-bold */}
          {/* pt-4: Additional top padding to fine-tune vertical positioning */}
          {/* Why separate div?: Overlays text cleanly without affecting SVG */}
          <div className="text-xl font-semibold pt-4">{score}/100</div>
        </div>
      </div>
    </div>
  );
};

// Export component for use in Summary.tsx
export default ScoreGauge;
