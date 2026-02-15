/**
 * ScoreBadge Component
 *
 * Purpose: Display a small colored badge indicator showing score status
 * Location: Used in Summary and Category components to show score quality
 *
 * What it does:
 * - Converts numeric score to color-coded badge text
 * - Shows "Strong" (green), "Good Start" (yellow), or "Needs Work" (red)
 * - Provides quick visual feedback without reading the number
 *
 * Why separate component?: Reused in multiple places, encapsulates scoring logic
 * Design pattern: Present score status not just as number, but as label + color
 *
 * Features:
 * - Circular/pill-shaped badge (rounded-full)
 * - Dynamic color and text based on score
 * - Small, compact design fits well in cards
 */

/**
 * ScoreBadgeProps Interface
 *
 * score: Numeric score from 0-100
 */
interface ScoreBadgeProps {
  score: number;
}

/**
 * ScoreBadge Component
 *
 * Props:
 * - score: Numeric score value
 *
 * What it does:
 * - Determines badge color and text based on score thresholds
 * - Renders small pill-shaped badge with color-coded styling
 *
 * How it works:
 * 1. Use if/else to set badgeColor and badgeText based on score
 * 2. Thresholds: >70=Strong/Green, 50-70=Good Start/Yellow, <50=Needs Work/Red
 * 3. Apply color classes and text to styled badge
 *
 * Why if/else not ternary?: Multiple variables to set, easier to read
 * Why separate variables?: Cleaner logic, easier to debug
 */
const ScoreBadge: React.FC<ScoreBadgeProps> = ({ score }) => {
  // Initialize badge styling variables
  // Why initialized to empty?: Prevents undefined, set in logic below
  let badgeColor = "";
  let badgeText = "";

  // Determine badge appearance based on score threshold
  // Why three categories?: Matches summary color system (green/yellow/red)
  // >70: Strong performance (green)
  // 50-70: Acceptable but room for improvement (yellow)
  // <50: Needs significant work (red)
  if (score > 70) {
    // Strong performance
    // bg-badge-green: Custom Tailwind class for green background
    // text-green-600: Dark green text color
    badgeColor = "bg-badge-green text-green-600";
    badgeText = "Strong";
  } else if (score > 49) {
    // Good start but needs improvement
    // bg-badge-yellow: Custom Tailwind class for yellow background
    // text-yellow-600: Dark yellow/gold text color
    badgeColor = "bg-badge-yellow text-yellow-600";
    badgeText = "Good Start";
  } else {
    // Needs work
    // bg-badge-red: Custom Tailwind class for red background
    // text-red-600: Dark red text color
    badgeColor = "bg-badge-red text-red-600";
    badgeText = "Needs Work";
  }

  return (
    // Badge container: Pill-shaped with padding and background
    // px-3 py-1: Horizontal padding 12px, vertical padding 4px (creates pill shape)
    // rounded-full: Full border radius (creates perfect pill shape)
    // {badgeColor}: Dynamic classes set above based on score
    <div className={`px-3 py-1 rounded-full ${badgeColor}`}>
      {/* Badge text */}
      {/* text-sm: Small font size for compact badge */}
      {/* font-medium: Medium font weight for readability */}
      {/* Color comes from badgeColor classes above */}
      <p className="text-sm font-medium">{badgeText}</p>
    </div>
  );
};

// Export component for use in Summary.tsx and other score displays
export default ScoreBadge;
