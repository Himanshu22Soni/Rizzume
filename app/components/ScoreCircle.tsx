/**
 * ScoreCircle Component
 *
 * Purpose: Display score as animated circular progress indicator
 * Location: app/components/ScoreCircle.tsx
 *
 * What it does:
 * - Renders a circular progress indicator (0-100)
 * - Shows score percentage with visual feedback
 * - Uses SVG for scalable, smooth animations
 * - Displays gradient-colored arc (pink to blue)
 * - Shows numeric score in center (e.g., "85/100")
 *
 * Used in:
 * - ResumeCard component (shows overall score)
 * - Summary component (shows category scores)
 * - Upload page (shows analysis progress)
 *
 * Props:
 * - score: number (0-100) - The score value to display
 * - Default: 75 if not provided
 *
 * How it works:
 * 1. Calculates circle circumference from radius
 * 2. Converts score (0-100) to progress (0-1)
 * 3. Calculates strokeDasharray offset based on progress
 * 4. Renders two circles:
 *    - Background circle (gray, full)
 *    - Progress circle (gradient, partial)
 * 5. Overlays score text in center
 *
 * Visual effect:
 * - Gray background provides context (100%)
 * - Colored arc fills as score increases
 * - Gradient: Pink (60%) → Blue (40%)
 * - Makes score quickly scannable
 *
 * Design rationale:
 * - Circular indicators are intuitive
 * - Easy to understand at a glance
 * - Professional, polished appearance
 * - Matches resume quality dashboard aesthetic
 *
 * Performance:
 * - Uses SVG (scalable, no image files)
 * - No animation (static snapshot)
 * - Lightweight, fast rendering
 * - Memoizable for reuse (same score = same render)
 */
const ScoreCircle = ({ score = 75 }: { score: number }) => {
  /**
   * Circle Dimensions & Calculations
   *
   * SVG coordinate system:
   * - radius: 40 units (circle size)
   * - stroke: 8 units (border thickness)
   * - normalizedRadius: radius - half of stroke width
   *   Why? Prevents stroke overflow at circle edges
   *
   * Progress calculation:
   * - circumference: 2π * radius (full circle length)
   * - progress: score / 100 (0 to 1)
   * - strokeDashoffset: circumference * (1 - progress)
   *
   * How strokeDasharray works:
   * - Array of visible/hidden dashes
   * - First value: length of visible dashes
   * - Second value: length of gaps (hidden)
   * - Example: [314, 314] = 50% visible, 50% hidden
   * - strokeDashoffset: shifts the pattern
   * - Offset moves the visible dashes around circle
   */
  const radius = 40;
  const stroke = 8;
  const normalizedRadius = radius - stroke / 2;
  const circumference = 2 * Math.PI * normalizedRadius;
  const progress = score / 100;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    // Container: 25x25 (100px) square, relative positioning
    // relative: For absolute positioning of score text
    // w-25 h-25: Tailwind custom sizing (specific dimensions)
    <div className="relative w-25 h-25">
      {/* SVG Canvas */}
      <svg
        // Fills parent container
        height="100%"
        width="100%"
        // Viewbox: 100x100 units (square canvas)
        // Coordinates range 0-100 for all elements
        viewBox="0 0 100 100"
        // transform -rotate-90: Rotates entire circle 90° counter-clockwise
        // Why? Makes score start from top (12 o'clock)
        // Default SVG circle starts from right (3 o'clock)
        // This makes it more intuitive visually
        className="transform -rotate-90"
      >
        {/* Background Circle - Gray Foundation */}
        {/* 
          Purpose: Shows full 360° reference (100%)
          Gives context for how much more is possible
          
          Attributes:
          - cx="50" cy="50": Center at middle of viewBox
          - r={normalizedRadius}: Radius (accounts for stroke width)
          - stroke="#e5e7eb": Light gray color
          - strokeWidth={stroke}: Border thickness (8 units)
          - fill="transparent": No fill (just outline)
        */}
        <circle
          cx="50"
          cy="50"
          r={normalizedRadius}
          stroke="#e5e7eb"
          strokeWidth={stroke}
          fill="transparent"
        />
        {/* Partial circle with gradient */}
        <defs>
          {/* SVG Gradient Definition */}
          {/* 
            Purpose: Define reusable gradient for progress circle
            
            linearGradient:
            - id="grad": Reference name (used in circle stroke)
            - x1="1" y1="0" x2="0" y2="1": Gradient direction
              x1→x2: Left to right (1→0 = reversed left)
              y1→y2: Top to bottom (0→1)
            - Result: Diagonal gradient from top-right to bottom-left
            
            Stops:
            - offset="0%": Start color (pink #FF97AD)
            - offset="100%": End color (blue #5171FF)
            - Creates smooth transition between colors
          */}
          <linearGradient id="grad" x1="1" y1="0" x2="0" y2="1">
            {/* Pink: Represents lower scores (caution color) */}
            <stop offset="0%" stopColor="#FF97AD" />
            {/* Blue: Represents higher scores (good color) */}
            <stop offset="100%" stopColor="#5171FF" />
          </linearGradient>
        </defs>
        {/* Progress Circle - Colored Arc */}
        {/* 
          Purpose: Shows actual score as partial arc
          Overlays on top of background circle
          
          Key attributes for animation effect:
          - strokeDasharray={circumference}
            Sets total dash length to full circle circumference
            Makes entire circle one continuous "dash"
          
          - strokeDashoffset={strokeDashoffset}
            Shifts pattern by calculated amount
            Offset = circumference * (1 - progress)
            Offset 0: All visible (100% score)
            Offset circumference: All hidden (0% score)
          
          - strokeLinecap="round"
            Rounds the end of the arc
            Makes it look polished, professional
          
          - stroke="url(#grad)"
            Uses gradient defined above
            Creates color transition effect
        */}
        <circle
          cx="50"
          cy="50"
          r={normalizedRadius}
          stroke="url(#grad)"
          strokeWidth={stroke}
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
        />
      </svg>

      {/* Score Text Overlay */}
      {/* 
        Purpose: Display numeric score in center of circle
        Positioned absolutely over the circles
        
        absolute: Remove from document flow
        inset-0: Stretch to fill entire parent (100% all sides)
        flex flex-col: Vertical centering
        items-center justify-center: Center both horizontally and vertically
        
        Why overlay text?:
        - Instantly readable
        - Shows exact score alongside visual
        - No need to estimate from circle
        - Important information prominent
      */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {/* Score display: "X/100" format */}
        {/* 
          font-semibold: Weight 600 (bold enough to stand out)
          text-sm: Small size (fits inside circle)
          Template literal: Shows score and max (e.g., "85/100")
        */}
        <span className="font-semibold text-sm">{`${score}/100`}</span>
      </div>
    </div>
  );
};

export default ScoreCircle;
