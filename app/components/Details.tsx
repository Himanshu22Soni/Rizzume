/**
 * Details Component Suite
 *
 * Purpose: Display detailed feedback for each resume category with tips
 * Location: Bottom section of resume detail page (resume.tsx)
 *
 * What it does:
 * - Shows 4 collapsible category sections (Tone, Content, Structure, Skills)
 * - Each section has score badge and expandable tips
 * - Tips separated into "good" (positive feedback) and "improve" (action items)
 * - Includes explanations for each tip
 *
 * Architecture:
 * - Main Details component renders accordion with 4 categories
 * - CategoryHeader: Title + score badge
 * - CategoryContent: Tips with icons and explanations
 * - Uses Accordion component for expand/collapse behavior
 *
 * Features:
 * - Color-coded tips (green for good, yellow for improve)
 * - Icons showing tip type (checkmark vs warning)
 * - Detailed explanations for each tip
 * - Smooth expand/collapse animations
 *
 * Why detailed format?: Helps resume owner understand specific improvements
 * Why separating tips?: Makes actionable feedback more scannable
 */

// Import utilities
import { cn } from "~/lib/utils";
// Import accordion components for expandable sections
import {
  Accordion,
  AccordionContent,
  AccordionHeader,
  AccordionItem,
} from "./Accordian";

/**
 * ScoreBadge Subcomponent (for Details context)
 *
 * Purpose: Display category score as a colored badge
 *
 * Props:
 * - score: Numeric score 0-100
 *
 * What it does:
 * - Shows score with color coding (green >69, yellow >39, red ≤39)
 * - Shows checkmark icon for good scores, warning icon for low scores
 * - Compact badge format with score/100
 *
 * Why separate from Summary's ScoreBadge?:
 * - Different styling needs (shows score/100 vs just status text)
 * - Used in accordion headers, needs smaller display
 *
 * How it works:
 * - Uses cn() to conditionally apply color classes
 * - Different thresholds than ScoreBadge in Summary.tsx (>69 vs >70)
 * - Displays icon + numeric score
 */
const ScoreBadge = ({ score }: { score: number }) => {
  return (
    // Badge container with flex layout and rounded pill shape
    // gap-1: Small horizontal gap between icon and text
    // px-2 py-0.5: Compact padding for small badge
    // rounded-[96px]: Full border radius for pill shape
    <div
      className={cn(
        "flex flex-row gap-1 items-center px-2 py-0.5 rounded-[96px]",
        // Conditional background color based on score
        score > 69
          ? "bg-badge-green"
          : score > 39
            ? "bg-badge-yellow"
            : "bg-badge-red",
      )}
    >
      {/* Icon: checkmark for good scores, warning for low scores */}
      {/* size-4: 16x16px icon */}
      <img
        src={score > 69 ? "/icons/check.svg" : "/icons/warning.svg"}
        alt="score"
        className="size-4"
      />
      {/* Score text: "75/100" format */}
      {/* text-sm font-medium: Small, bold text */}
      {/* Color depends on score threshold same as background */}
      <p
        className={cn(
          "text-sm font-medium",
          score > 69
            ? "text-badge-green-text"
            : score > 39
              ? "text-badge-yellow-text"
              : "text-badge-red-text",
        )}
      >
        {score}/100
      </p>
    </div>
  );
};

/**
 * CategoryHeader Subcomponent
 *
 * Purpose: Header for accordion section showing title and score
 *
 * Props:
 * - title: Category name (e.g., "Tone & Style")
 * - categoryScore: Numeric score for this category
 *
 * What it does:
 * - Displays category name with score badge
 * - Used as accordion header content
 * - Allows user to see score before expanding
 *
 * Why separate component?: Reused 4 times for each category
 * Design: Title on left, score badge on right
 */
const CategoryHeader = ({
  title,
  categoryScore,
}: {
  title: string;
  categoryScore: number;
}) => {
  return (
    // Horizontal layout: Title + Score badge
    // gap-4: Space between title and badge
    // py-2: Vertical padding for comfortable click target
    <div className="flex flex-row gap-4 items-center py-2">
      {/* Category title */}
      {/* text-2xl: Large, prominent heading */}
      {/* font-semibold: Bold but not as heavy as font-bold */}
      <p className="text-2xl font-semibold">{title}</p>

      {/* Score badge: Colored indicator with numeric score */}
      <ScoreBadge score={categoryScore} />
    </div>
  );
};

/**
 * CategoryContent Subcomponent
 *
 * Purpose: Display tips for category (good + improve items with explanations)
 *
 * Props:
 * - tips: Array of tip objects with:
 *   - type: "good" or "improve"
 *   - tip: Brief tip name/title
 *   - explanation: Detailed explanation of the tip
 *
 * What it does:
 * - Shows tips in two formats: Quick grid view + detailed card view
 * - Quick view: Grid of 2 columns with icons and tip names
 * - Detailed view: Full cards with explanations
 * - Color coded: Green for good, yellow for improve
 *
 * Layout approach:
 * 1. Grid of tip names with icons (overview)
 * 2. Detailed cards below with full explanations
 *
 * Why two views?:
 * - Quick grid for scanning tips at a glance
 * - Detailed cards for reading explanations when expanded
 * - Helps user prioritize (good tips are already working, improve items need action)
 */
const CategoryContent = ({
  tips,
}: {
  tips: { type: "good" | "improve"; tip: string; explanation: string }[];
}) => {
  return (
    // Main container: Vertical flex layout
    // gap-4: Space between grid and detail cards
    // w-full: Takes full width
    <div className="flex flex-col gap-4 items-center w-full">
      {/* Quick reference grid: Tip names with icons */}
      {/* grid grid-cols-2 gap-4: 2-column layout with spacing */}
      {/* bg-gray-50 w-full rounded-lg px-5 py-4: Gray background container */}
      <div className="bg-gray-50 w-full rounded-lg px-5 py-4 grid grid-cols-2 gap-4">
        {/* Map through all tips to show in grid */}
        {tips.map((tip, index) => (
          <div key={index} className="flex flex-row gap-2 items-center">
            {/* Icon: checkmark for good, warning for improve */}
            {/* size-5: 20x20px icon */}
            <img
              src={
                tip.type === "good" ? "/icons/check.svg" : "/icons/warning.svg"
              }
              alt="score"
              className="size-5"
            />
            {/* Tip name */}
            {/* text-xl: Large readable text */}
            {/* text-gray-500: Gray color for secondary content */}
            <p className="text-xl text-gray-500 ">{tip.tip}</p>
          </div>
        ))}
      </div>

      {/* Detailed tips section: Full cards with explanations */}
      {/* gap-4: Space between each tip card */}
      {/* w-full: Full width */}
      <div className="flex flex-col gap-4 w-full">
        {/* Map through tips again to show detailed cards */}
        {tips.map((tip, index) => (
          <div
            // key: Use index + tip text for unique key (tip text shouldn't change)
            key={index + tip.tip}
            // Conditional styling based on tip type
            // rounded-2xl p-4: Padding and rounded corners
            // border: 1px border for definition
            // Color: Green for good tips, yellow for improve
            className={cn(
              "flex flex-col gap-2 rounded-2xl p-4",
              tip.type === "good"
                ? "bg-green-50 border border-green-200 text-green-700"
                : "bg-yellow-50 border border-yellow-200 text-yellow-700",
            )}
          >
            {/* Tip header: Icon + title */}
            {/* gap-2: Space between icon and title */}
            <div className="flex flex-row gap-2 items-center">
              {/* Icon matching tip type */}
              {/* size-5: 20x20px icon */}
              <img
                src={
                  tip.type === "good"
                    ? "/icons/check.svg"
                    : "/icons/warning.svg"
                }
                alt="score"
                className="size-5"
              />
              {/* Tip title */}
              {/* text-xl font-semibold: Large, bold heading */}
              <p className="text-xl font-semibold">{tip.tip}</p>
            </div>

            {/* Detailed explanation text */}
            {/* No class styling: Inherits color from parent card's className */}
            <p>{tip.explanation}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * Main Details Component
 *
 * Purpose: Render all 4 category feedback sections as expandable accordions
 *
 * Props:
 * - feedback: Feedback object containing all 4 categories with tips
 *
 * What it does:
 * - Creates accordion wrapper
 * - Renders 4 AccordionItems, one per category
 * - Each item has header (CategoryHeader) and content (CategoryContent)
 * - Users can expand/collapse each category to read details
 *
 * How it works:
 * 1. Wrap sections in Accordion (allows expand/collapse)
 * 2. For each category (Tone, Content, Structure, Skills):
 *    - Create AccordionItem with unique ID
 *    - Add AccordionHeader with title and score
 *    - Add AccordionContent with detailed tips
 * 3. Accordion manages which items are open
 *
 * Why separate accordions per category?:
 * - Each category has different tips and score
 * - User can focus on one category at a time
 * - Reduces visual clutter, information is scannable
 * - Smooth animations provide better UX
 *
 * IDs used: "tone-style", "content", "structure", "skills"
 * Why IDs?: Accordion needs unique ID to track which item is open
 */
const Details = ({ feedback }: { feedback: Feedback }) => {
  return (
    // Container for accordion
    // gap-4: Space between accordion items (handled by Accordion's space-y-2)
    // w-full: Full width
    <div className="flex flex-col gap-4 w-full">
      {/* Accordion provider: Manages expand/collapse state */}
      <Accordion>
        {/* CATEGORY 1: Tone & Style */}
        <AccordionItem id="tone-style">
          {/* Header: Clickable section showing title and score */}
          <AccordionHeader itemId="tone-style">
            <CategoryHeader
              title="Tone & Style"
              categoryScore={feedback.toneAndStyle.score}
            />
          </AccordionHeader>
          {/* Content: Expandable tips section */}
          <AccordionContent itemId="tone-style">
            <CategoryContent tips={feedback.toneAndStyle.tips} />
          </AccordionContent>
        </AccordionItem>

        {/* CATEGORY 2: Content */}
        <AccordionItem id="content">
          <AccordionHeader itemId="content">
            <CategoryHeader
              title="Content"
              categoryScore={feedback.content.score}
            />
          </AccordionHeader>
          <AccordionContent itemId="content">
            <CategoryContent tips={feedback.content.tips} />
          </AccordionContent>
        </AccordionItem>

        {/* CATEGORY 3: Structure */}
        <AccordionItem id="structure">
          <AccordionHeader itemId="structure">
            <CategoryHeader
              title="Structure"
              categoryScore={feedback.structure.score}
            />
          </AccordionHeader>
          <AccordionContent itemId="structure">
            <CategoryContent tips={feedback.structure.tips} />
          </AccordionContent>
        </AccordionItem>

        {/* CATEGORY 4: Skills */}
        <AccordionItem id="skills">
          <AccordionHeader itemId="skills">
            <CategoryHeader
              title="Skills"
              categoryScore={feedback.skills.score}
            />
          </AccordionHeader>
          <AccordionContent itemId="skills">
            <CategoryContent tips={feedback.skills.tips} />
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
};

// Export component for use in resume.tsx
export default Details;
