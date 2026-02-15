/**
 * Summary Component
 *
 * Purpose: Display overall resume score and category breakdown
 * Location: Top section of resume detail page (resume.tsx)
 *
 * Features:
 * - Shows overall score with animated gauge
 * - Displays all 4 category scores (Tone, Content, Structure, Skills)
 * - Color-coded scores: Green >70%, Yellow 50-70%, Red <50%
 * - Each category has score badge indicator
 * - Responsive layout for mobile and desktop
 *
 * Why separate component?: Encapsulates scoring display logic and styling
 * Why Category subcomponent?: DRY principle - all 4 categories have same structure
 * Why color gradient?: Immediate visual feedback on score quality
 */

// Import child components for visual scoring displays
import ScoreBadge from "./ScoreBadge";
import ScoreGauge from "./ScoreGauge";

/**
 * Category Subcomponent
 * Displays a single score category with title, badge, and color-coded score
 *
 * Props:
 * - title: Category name (e.g., "Tone & Style")
 * - score: Numeric score 0-100
 *
 * What it does:
 * - Renders category name with colored badge
 * - Shows score/100 with dynamic text color based on score
 *
 * How it works:
 * - Uses ternary operators to determine text color based on score thresholds
 * - Why 3 colors?: Clear visual hierarchy (green=good, yellow=okay, red=needs work)
 * - Why border-top?: Separates categories visually
 *
 * Why use subcomponent?: Makes Summary cleaner, avoids repeating 4 identical structures
 */
const Category = ({ title, score }: { title: string; score: number }) => {
  // Determine text color based on score thresholds
  // > 70: Green (excellent)
  // 50-70: Yellow (acceptable)
  // < 50: Red (needs improvement)
  // Why dynamic?: Provides instant visual feedback without reading number
  const textColor =
    score > 70
      ? "text-green-600"
      : score > 49
        ? "text-yellow-600"
        : "text-red-600";

  return (
    // resume-summary: Custom CSS class for styling
    // category: Custom CSS for internal category styling (border, padding)
    <div className="resume-summary">
      <div className="category">
        {/* Category header: Title + Badge */}
        {/* flex-row: Aligns items horizontally */}
        {/* gap-2: Space between title and badge */}
        {/* justify-center: Centers items in the flex row */}
        <div className="flex flex-row gap-2 items-center justify-center">
          {/* Category title - bold, large text */}
          <p className="text-2xl">{title}</p>

          {/* ScoreBadge: Shows colored circle indicator (green/yellow/red) */}
          {/* Why separate component?: Reused in multiple places, encapsulates badge styling */}
          <ScoreBadge score={score} />
        </div>

        {/* Score display: "75/100" format */}
        {/* Why separate from title?: Score emphasized below, different styling */}
        <p className="text-2xl">
          {/* Score with dynamic color - colored based on performance */}
          <span className={textColor}>{score}</span>/100
        </p>
      </div>
    </div>
  );
};

/**
 * Summary Component
 * Main component displaying overall resume feedback summary
 *
 * Props:
 * - feedback: Feedback object containing overallScore and all 4 category scores
 *
 * What it does:
 * - Renders overall score with animated gauge chart
 * - Lists 4 category scores with color coding
 * - Provides explanation text about score calculation
 *
 * How it works:
 * - Uses ScoreGauge to animate circular progress chart
 * - Uses Category subcomponent 4x for consistent category display
 * - Color coding provides at-a-glance quality assessment
 *
 * Why design?: Gives resume owner immediate understanding of strengths/weaknesses
 */
const Summary = ({ feedback }: { feedback: Feedback }) => {
  return (
    // Main white container with shadow for depth
    // bg-white: White background for content distinction
    // rounded-2xl: Large border radius for modern look
    // shadow-md: Subtle shadow for visual hierarchy
    // w-full: Takes full width of parent container
    <div className="bg-white rounded-2xl shadow-md w-full">
      {/* Header section: Overall score gauge + explanation */}
      {/* flex-row: Horizontal layout on larger screens */}
      {/* gap-8: Large gap between gauge and text */}
      {/* p-4: Padding around content */}
      <div className="flex flex-row items-center p-4 gap-8">
        {/* ScoreGauge: Animated circular progress chart */}
        {/* Why custom component?: Requires SVG path animation, complex calculation */}
        {/* Shows: Overall score as percentage on circular gauge */}
        <ScoreGauge score={feedback.overallScore} />

        {/* Explanation text section */}
        {/* flex-col: Stacks title and description vertically */}
        {/* gap-2: Small gap between elements */}
        <div className="flex flex-col gap-2">
          {/* Main heading */}
          <h2 className="text-2xl font-bold">Your Resume Score</h2>

          {/* Subtext explaining how score is calculated */}
          {/* text-gray-500: Lighter gray for secondary information */}
          <p className="text-sm text-gray-500">
            This score is calculated based on the variables listed below.
          </p>
        </div>
      </div>

      {/* Category breakdown section */}
      {/* Each category displayed using Category subcomponent */}
      {/* Why separate render?: Keeps component clean and readable */}

      {/* Tone & Style category: Checks resume language, formatting, tone */}
      <Category title="Tone & Style" score={feedback.toneAndStyle.score} />

      {/* Content category: Checks relevance, completeness, accuracy of content */}
      <Category title="Content" score={feedback.content.score} />

      {/* Structure category: Checks formatting, organization, readability */}
      <Category title="Structure" score={feedback.structure.score} />

      {/* Skills category: Checks if technical skills are properly highlighted */}
      <Category title="Skills" score={feedback.skills.score} />
    </div>
  );
};

// Export for use in resume.tsx detail page
export default Summary;
