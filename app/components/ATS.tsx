/**
 * ATS Component
 *
 * Purpose: Display ATS (Applicant Tracking System) compatibility score and suggestions
 * Location: Featured section on resume detail page (resume.tsx)
 *
 * What it does:
 * - Shows ATS score (0-100) with visual indicators
 * - Displays color-coded background based on score
 * - Lists specific ATS compatibility suggestions
 * - Shows "good" items (✓) vs "improve" items (⚠) with different colors
 *
 * Why important?: ATS systems are first filter for job applications
 * Critical info?: Resume must pass ATS before human recruiters see it
 *
 * Features:
 * - Dynamic icon based on score (good/warning/bad SVG)
 * - Color gradient background (green/yellow/red)
 * - Motivational text based on performance
 * - Separated good/improve suggestions with icons
 */

import React from "react";

/**
 * Suggestion Interface
 * Represents a single ATS feedback suggestion item
 *
 * type: "good" = positive feedback (already doing well)
 *       "improve" = area needing work
 * tip: Text content of the suggestion
 */
interface Suggestion {
  type: "good" | "improve";
  tip: string;
}

/**
 * ATSProps Interface
 * Props for the ATS component
 *
 * score: Numeric ATS compatibility score (0-100)
 * suggestions: Array of Suggestion objects for display
 */
interface ATSProps {
  score: number;
  suggestions: Suggestion[];
}

/**
 * ATS Component
 *
 * Props:
 * - score: ATS score number
 * - suggestions: Array of ATS suggestions
 *
 * What it does:
 * - Renders ATS feedback with dynamic styling based on score
 * - Displays suggestions list with visual indicators
 * - Provides encouragement and context about ATS importance
 *
 * How it works:
 * - Uses ternary operators to set colors/icons/text based on score
 * - Maps through suggestions array to render each item
 * - Color coding: Green >70, Yellow 50-70, Red <50
 *
 * Why design?: Makes ATS feedback immediately understandable and actionable
 */
const ATS: React.FC<ATSProps> = ({ score, suggestions }) => {
  // Determine background gradient color based on score
  // Why dynamic?: Color provides immediate visual feedback on ATS performance
  // >70: Green (good ATS compatibility)
  // 50-70: Yellow (acceptable, some improvements needed)
  // <50: Red (poor ATS compatibility, major work needed)
  const gradientClass =
    score > 69
      ? "from-green-100"
      : score > 49
        ? "from-yellow-100"
        : "from-red-100";

  // Determine which icon to display based on score
  // Why icons?: Visual representation makes score immediately clear
  // ats-good.svg: Green checkmark for high scores
  // ats-warning.svg: Yellow warning for medium scores
  // ats-bad.svg: Red X for low scores
  const iconSrc =
    score > 69
      ? "/icons/ats-good.svg"
      : score > 49
        ? "/icons/ats-warning.svg"
        : "/icons/ats-bad.svg";

  // Determine motivational subtitle based on score
  // Why dynamic text?: Provides emotional context and motivation
  // Encourages resume owner to keep improving
  const subtitle =
    score > 69 ? "Great Job!" : score > 49 ? "Good Start" : "Needs Improvement";

  return (
    // Main container with dynamic gradient background
    // bg-linear-to-b: Gradient from color to white (top to bottom)
    // {gradientClass} to-white: Dynamic gradient color + white bottom
    // rounded-2xl: Large border radius for modern card look
    // shadow-md: Subtle shadow for depth
    // w-full: Full width of container
    // p-6: Padding around all content
    <div
      className={`bg-linear-to-b ${gradientClass} to-white rounded-2xl shadow-md w-full p-6`}
    >
      {/* Header section: Icon + Score title */}
      {/* flex items-center: Horizontally aligned items */}
      {/* gap-4: Space between icon and text */}
      {/* mb-6: Bottom margin to separate from content below */}
      <div className="flex items-center gap-4 mb-6">
        {/* Dynamic icon reflecting ATS score status */}
        {/* w-12 h-12: Fixed size (48x48px) */}
        <img src={iconSrc} alt="ATS Score Icon" className="w-12 h-12" />

        {/* Header text */}
        <div>
          {/* Main title with score display */}
          <h2 className="text-2xl font-bold">ATS Score - {score}/100</h2>
        </div>
      </div>

      {/* Description and suggestions section */}
      {/* mb-6: Bottom margin to separate sections */}
      <div className="mb-6">
        {/* Motivational subtitle based on score */}
        {/* text-xl: Large text */}
        {/* font-semibold: Bold but not as heavy as font-bold */}
        {/* mb-2: Bottom margin for spacing */}
        <h3 className="text-xl font-semibold mb-2">{subtitle}</h3>

        {/* Explanation of what ATS score means */}
        {/* text-gray-600: Gray color for secondary text */}
        {/* mb-4: Bottom margin before suggestions list */}
        <p className="text-gray-600 mb-4">
          This score represents how well your resume is likely to perform in
          Applicant Tracking Systems used by employers.
        </p>

        {/* Suggestions list section */}
        {/* space-y-3: Tailwind class adding vertical gap between items */}
        {/* Why space-y?: Cleaner than manual margin, consistent spacing */}
        <div className="space-y-3">
          {/* Map through suggestions array to render each one */}
          {/* key: React requires key for list items for proper re-rendering */}
          {/* index: Using index as key (not ideal but acceptable for static list) */}
          {suggestions.map((suggestion, index) => (
            <div key={index} className="flex items-start gap-3">
              {/* Icon for suggestion type */}
              {/* Conditional: green check for "good", orange warning for "improve" */}
              {/* mt-1: Top margin to align with text (icons start higher) */}
              <img
                src={
                  suggestion.type === "good"
                    ? "/icons/check.svg"
                    : "/icons/warning.svg"
                }
                alt={suggestion.type === "good" ? "Check" : "Warning"}
                className="w-5 h-5 mt-1"
              />

              {/* Suggestion text */}
              {/* Conditional color: green for "good", amber for "improve" */}
              {/* Why dynamic color?: Helps user quickly understand if item is positive or negative */}
              <p
                className={
                  suggestion.type === "good"
                    ? "text-green-700"
                    : "text-amber-700"
                }
              >
                {suggestion.tip}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Closing encouragement message */}
      {/* text-gray-700: Dark gray for important text */}
      {/* italic: Slightly different styling to distinguish as motivational note */}
      {/* Why italics?: Visual distinction from main content, feels more personal */}
      <p className="text-gray-700 italic">
        Keep refining your resume to improve your chances of getting past ATS
        filters and into the hands of recruiters.
      </p>
    </div>
  );
};

// Export component for use in resume.tsx
export default ATS;
