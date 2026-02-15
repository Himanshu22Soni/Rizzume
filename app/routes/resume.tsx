/**
 * Resume Detail Route Component
 *
 * Purpose: Display complete AI analysis results for a resume
 * URL: /resume/:id
 *
 * What it does:
 * - Fetches resume data from KV store by ID
 * - Loads resume PDF and preview image from storage
 * - Displays left side: Resume image/PDF preview
 * - Displays right side: Detailed AI feedback (3 sections)
 * - Shows Summary (overall score + categories)
 * - Shows ATS compatibility feedback
 * - Shows Details (expandable tips per category)
 *
 * Layout:
 * - Left column (sticky): Resume image preview with PDF link
 * - Right column: AI feedback sections (scrollable)
 * - Responsive: Stacks vertically on mobile (flex-col-reverse)
 *
 * Data Flow:
 * 1. Extract resume ID from URL params (/resume/uuid-123)
 * 2. Check authentication (redirect to login if needed)
 * 3. Fetch resume data from KV store
 * 4. Retrieve PDF and image files from storage
 * 5. Create object URLs for display
 * 6. Render UI with feedback components
 *
 * Features:
 * - Authentication protection
 * - Fallback loading animation while fetching
 * - PDF link for downloading original resume
 * - Back button navigation to home
 * - Smooth animations
 * - Mobile responsive layout
 */

// Import routing hooks and components
import { Link, useNavigate, useParams } from "react-router";
// Import React hooks
import { useEffect, useState } from "react";

// Import Puter store for backend services
import { usePuterStore } from "~/lib/puter";

// Import feedback display components
import Summary from "~/components/Summary";
import ATS from "~/components/ATS";
import Details from "~/components/Details";

/**
 * Meta function for SEO
 * Sets page title and description
 */
export const meta = () => [
  // Browser tab title
  { title: "Resumind | Review " },
  // Search engine description
  { name: "description", content: "Detailed overview of your resume" },
];

/**
 * Resume Component
 *
 * Purpose: Display detailed resume analysis and feedback
 *
 * Props: None (uses URL params and route context)
 *
 * What it does:
 * - Renders two-column layout: resume preview + feedback
 * - Fetches data from Puter KV store
 * - Loads files from Puter storage
 * - Displays feedback from AI analysis
 * - Protects page with authentication check
 *
 * How it works:
 * 1. useParams() extracts :id from URL
 * 2. Auth check effect: Redirect if not authenticated
 * 3. Data loading effect: Fetch resume from KV store
 * 4. File retrieval: Load PDF and image from storage
 * 5. Create object URLs for display
 * 6. Render components with feedback data
 *
 * Why two effects?:
 * - Auth check must run first and complete
 * - Data loading depends on id param to be stable
 *
 * Why object URLs?:
 * - Create downloadable links from blob data
 * - URL.createObjectURL() creates browser link to blob
 */
const Resume = () => {
  // Destructure Puter services from store
  const { auth, isLoading, fs, kv } = usePuterStore();

  // Get resume ID from URL: /resume/:id
  // useParams() extracts :id parameter from route
  const { id } = useParams();

  // State: URL for displaying resume image preview
  // Created from image file blob using URL.createObjectURL()
  const [imageUrl, setImageUrl] = useState("");

  // State: URL for linking to downloadable PDF
  // Created from PDF file blob, allows download via <a> tag
  const [resumeUrl, setResumeUrl] = useState("");

  // State: Parsed feedback object from AI analysis
  // Contains: overall score, category scores, ATS feedback, tips, etc
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  // Get navigation function for redirecting to auth
  const navigate = useNavigate();

  /**
   * Authentication Protection Effect
   *
   * What it does:
   * - Checks if user is authenticated
   * - Redirects to login if not
   * - ?next=/resume/{id} allows return after login
   *
   * Dependencies: [isLoading]
   * - Runs when isLoading changes
   * - Checks auth after Puter services initialize
   *
   * Why separate effect?:
   * - Must run before data loading
   * - Ensures auth before attempting KV access
   */
  useEffect(() => {
    // Wait for Puter services to initialize (isLoading = false)
    // Then check if user is authenticated
    if (!isLoading && !auth.isAuthenticated) {
      // Not authenticated: redirect to login
      // ?next=/resume/{id} tells auth page to return here after login
      navigate(`/auth?next=/resume/${id}`);
    }
  }, [isLoading]);

  /**
   * Data Loading Effect
   *
   * What it does:
   * - Fetches resume data from KV store
   * - Loads PDF file from storage
   * - Loads image file from storage
   * - Creates object URLs for display
   * - Sets state for UI rendering
   *
   * How it works:
   * 1. kv.get(`resume:${id}`) → retrieves stored resume data
   * 2. Parse JSON data object
   * 3. fs.read(resumePath) → retrieves PDF file as blob
   * 4. fs.read(imagePath) → retrieves image file as blob
   * 5. URL.createObjectURL() → creates links for display
   * 6. Set state with URLs and feedback
   *
   * Why async function?: Need to await multiple async operations
   * Why each null check?: Handle missing files gracefully
   *
   * Dependencies: [id]
   * - Runs when id changes (usually once on mount)
   * - Re-runs if user navigates to different resume
   */
  useEffect(() => {
    const loadResume = async () => {
      // ===== STEP 1: Fetch resume from KV store =====
      // kv.get() retrieves stored JSON by key: resume:uuid
      const resume = await kv.get(`resume:${id}`);

      // Check if resume exists
      if (!resume) return;

      // Parse stored JSON string to object
      // Contains: id, resumePath, imagePath, companyName, jobTitle, jobDescription, feedback
      const data = JSON.parse(resume);

      // ===== STEP 2: Load PDF file =====
      // fs.read() retrieves file from Puter storage as blob
      const resumeBlob = await fs.read(data.resumePath);

      // Check if file retrieved successfully
      if (!resumeBlob) return;

      // ===== STEP 3: Create PDF object URL =====
      // Wrap blob with correct MIME type
      // URL.createObjectURL() creates browser link to blob data
      // This URL can be used in <a href> for download or display
      const pdfBlob = new Blob([resumeBlob], { type: "application/pdf" });
      const resumeUrl = URL.createObjectURL(pdfBlob);
      setResumeUrl(resumeUrl);

      // ===== STEP 4: Load image file =====
      // fs.read() retrieves preview image from storage
      const imageBlob = await fs.read(data.imagePath);

      // Check if image retrieved successfully
      if (!imageBlob) return;

      // Create image object URL for display
      const imageUrl = URL.createObjectURL(imageBlob);
      setImageUrl(imageUrl);

      // ===== STEP 5: Set feedback state =====
      // Store parsed feedback object for rendering
      setFeedback(data.feedback);

      // Log for debugging
      console.log({ resumeUrl, imageUrl, feedback: data.feedback });
    };

    // Call async function
    loadResume();
  }, [id]);

  return (
    // Main page container
    // pt-0!: Remove top padding with !important override
    // (Navbar or other elements might add padding, override it here)
    <main className="pt-0!">
      {/* Navigation bar */}
      {/* resume-nav: Custom CSS for navigation styling */}
      <nav className="resume-nav">
        {/* Back button link */}
        {/* Links to home page */}
        <Link to="/" className="back-button">
          {/* Back arrow icon */}
          <img src="/icons/back.svg" alt="logo" className="w-2.5 h-2.5" />
          {/* Back text label */}
          <span className="text-gray-800 text-sm font-semibold">
            Back to Homepage
          </span>
        </Link>
      </nav>

      {/* Two-column layout container */}
      {/* flex flex-row: Horizontal layout on desktop */}
      {/* w-full: Full width */}
      {/* max-lg:flex-col-reverse: Stack vertically on mobile, image below text */}
      <div className="flex flex-row w-full max-lg:flex-col-reverse">
        {/* LEFT COLUMN: Resume Preview Section */}
        {/* feedback-section: Custom CSS for section styling */}
        {/* bg-[url(...)]: Background image */}
        {/* bg-cover: Image covers full background */}
        {/* h-screen: Full viewport height */}
        {/* sticky top-0: Stays in viewport when scrolling */}
        {/* flex justify-center items-center: Center image in space */}
        <section className="feedback-section bg-[url('/images/bg-small.svg') bg-cover h-screen sticky top-0 items-center justify-center">
          {/* Conditional: Only show image if both URLs loaded */}
          {/* Why check both?: Image and PDF are retrieved in sequence */}
          {imageUrl && resumeUrl && (
            // Resume preview container
            // animate-in fade-in: Fade in animation when image loads
            // duration-1000: 1 second animation
            // gradient-border: Custom CSS for decorative gradient border
            // h-[90%] max-wxl:h-fit: 90% height, auto on smaller screens
            // w-fit: Width fits content
            <div className="animate-in fade-in duration-1000 gradient-border max-sm:m-0 h-[90%] max-wxl:h-fit w-fit">
              {/* Link to PDF for download */}
              {/* href={resumeUrl}: Object URL to PDF blob */}
              {/* target="_blank": Opens in new tab */}
              {/* rel="noopener noreferrer": Security attributes */}
              {/* Why link?: Allows user to download original PDF */}
              <a href={resumeUrl} target="_blank" rel="noopener noreferrer">
                {/* Resume preview image */}
                {/* src={imageUrl}: Preview image generated from PDF */}
                {/* object-contain: Maintains aspect ratio, fits in container */}
                {/* rounded-2xl: Large border radius for modern look */}
                <img
                  src={imageUrl}
                  className="w-full h-full object-contain rounded-2xl"
                  title="resume"
                />
              </a>
            </div>
          )}
        </section>

        {/* RIGHT COLUMN: Feedback Section */}
        {/* feedback-section: Custom CSS for styling */}
        {/* Scrollable container for feedback components */}
        <section className="feedback-section">
          {/* Page heading */}
          {/* text-4xl: Large heading */}
          {/* text-black!: Black text with !important */}
          {/* font-bold: Bold font weight */}
          <h2 className="text-4xl text-black! font-bold">Resume Review</h2>

          {/* Conditional rendering based on feedback state */}
          {feedback ? (
            // FEEDBACK LOADED: Show all feedback components
            // animate-in fade-in duration-1000: Fade in animation
            // flex flex-col gap-8: Vertical layout with large spacing
            <div className="flex flex-col gap-8 animate-in fade-in duration-1000">
              {/* COMPONENT 1: Summary */}
              {/* Shows overall score and category breakdown */}
              {/* feedback: Pass entire feedback object */}
              <Summary feedback={feedback} />

              {/* COMPONENT 2: ATS Compatibility */}
              {/* Shows ATS score and specific tips */}
              {/* score: ATS score extracted from feedback */}
              {/* suggestions: ATS tips/suggestions array */}
              <ATS
                score={feedback.ATS.score || 0}
                suggestions={feedback.ATS.tips || []}
              />

              {/* COMPONENT 3: Details */}
              {/* Shows expandable category tips */}
              {/* feedback: Pass entire feedback for category access */}
              <Details feedback={feedback} />
            </div>
          ) : (
            // LOADING STATE: Show loading animation while fetching
            // Displayed while feedback hasn't loaded yet
            // resume-scan-2.gif: Animated loading indicator
            <img src="/images/resume-scan-2.gif" className="w-full" />
          )}
        </section>
      </div>
    </main>
  );
};

// Export component as default route
export default Resume;
