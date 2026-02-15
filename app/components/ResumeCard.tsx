/**
 * ResumeCard Component
 *
 * Purpose: Display individual resume in a grid card format
 * Location: Rendered on home page in a 3-column grid
 *
 * Features:
 * - Shows company name and job title
 * - Displays resume thumbnail image
 * - Shows overall score with animated circle
 * - Clickable card links to detailed resume page
 * - Smooth fade-in animation on load
 *
 * Why separate component?: Reusable, easy to style consistently
 * Why Link wrapper?: Client-side navigation without page reload
 * Why ScoreCircle?: Visual indicator of resume quality at a glance
 */

import React from "react";
// React Router Link for client-side navigation
import { Link } from "react-router";
// Import child component for score visualization
import ScoreCircle from "./ScoreCircle";

/**
 * ResumeCard Component Props
 * Destructures resume object with key properties needed for display
 */
const ResumeCard = ({
  resume: {
    id, // Unique identifier - used in URL
    companyName, // Company name to display
    jobTitle, // Job position for this resume
    feedback, // Feedback object containing overallScore
    imagePath, // URL path to resume thumbnail image
  },
}: {
  // Type definition for resume object
  resume: Resume;
}) => {
  return (
    // Link component wraps entire card - clicking anywhere navigates to resume detail page
    // Why Link?: Provides native browser navigation history and better performance
    // to: Dynamic route using resume ID - e.g., "/resume/uuid-123"
    <Link
      to={`/resume/${id}`}
      // CSS classes: custom resume-card style + Tailwind animation
      // animate-in: Fade in animation on component mount
      // duration-1000: Animation takes 1 second (1000ms)
      className="resume-card animate-in fade-in duration-1000"
    >
      {/* Header section: Title info + Score */}
      <div className="resume-card-header">
        {/* Left side: Company and job info */}
        <div className="flex flex-col gap-2">
          {/* Company name - bold, black text */}
          <h2 className="text-black! font-bold wrap-break-word">
            {companyName}
          </h2>
          {/* Job title - gray, slightly smaller */}
          <h3 className="text-lg wrap-break-word text-gray-500">{jobTitle}</h3>
        </div>

        {/* Right side: Overall score display */}
        {/* shrink-0: Prevents score circle from shrinking in flex container */}
        <div className="shrink-0">
          {/* ScoreCircle: Custom component showing animated score circle */}
          <ScoreCircle score={feedback.overallScore} />
        </div>
      </div>

      {/* Resume thumbnail image section */}
      {/* Gradient border container for visual appeal */}
      <div className="gradient-border animate-in fade-in duration-1000">
        <div className="w-full h-full">
          {/* Resume preview image */}
          <img
            src={imagePath}
            alt={`${companyName} resume thumbnail`}
            // object-cover: Maintains aspect ratio, fills container
            // w-full: Takes full width of container
            // h-87.5: Fixed height (350px), h-50 on mobile (200px)
            // rounded-md: Medium border radius
            className="object-cover w-full h-87.5 max-sm:h-50 rounded-md"
          />
        </div>
      </div>
    </Link>
  );
};

// Export component for use in home.tsx
export default ResumeCard;
