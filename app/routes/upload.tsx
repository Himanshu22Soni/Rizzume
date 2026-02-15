/**
 * Upload Route Component
 *
 * Purpose: Resume upload and AI analysis page
 * URL: /upload
 *
 * What it does:
 * - Displays form to collect company, job title, and job description
 * - Allows user to upload PDF resume
 * - Shows real-time status messages during processing
 * - Converts PDF to image for preview
 * - Sends resume to AI for analysis
 * - Stores results and redirects to detail page
 *
 * Complete Analysis Pipeline:
 * 1. User fills form (company, job title, description)
 * 2. User uploads PDF resume file
 * 3. Upload button clicked:
 *    - Upload resume PDF to Puter.js file storage
 *    - Convert PDF to PNG image using PDF.js
 *    - Upload image to storage
 *    - Send PDF to Claude AI with job context
 *    - Parse AI response (removes markdown)
 *    - Store data in KV database
 *    - Redirect to resume detail page
 *
 * Error Handling: Each step has error catch with user-friendly messages
 * Status Messages: Real-time feedback during processing
 *
 * Features:
 * - Multi-step form validation
 * - Real-time processing status display
 * - Animated loading GIF during processing
 * - Comprehensive error messages
 * - Auto-redirect on success
 */

// Import constants and AI instructions
import { prepareInstructions } from "../../constants";
// Import React hooks
import { useState, type FormEvent } from "react";
// Import routing
import { useNavigate } from "react-router";

// Import components
import FileUploader from "~/components/FileUploader";
import Navbar from "~/components/Navbar";

// Import utilities and services
import { convertPdfToImage } from "~/lib/pdf2img";
import { usePuterStore } from "~/lib/puter";
import { generateUUID } from "~/lib/utils";

/**
 * Meta function for SEO
 * Sets page title and description
 */
export const meta = () => {
  return [
    { title: "Upload | Rizzumé.ai" },
    { name: "description", content: "Upload page for Rizzumé.ai" },
  ];
};

/**
 * Upload Component
 *
 * Purpose: Handle resume upload and analysis workflow
 *
 * What it does:
 * - Renders form for resume metadata (company, job, description)
 * - Manages file upload via FileUploader component
 * - Orchestrates complex analysis pipeline
 * - Shows progress/status during processing
 * - Redirects to results page after completion
 *
 * How it works:
 * 1. User fills form fields and selects resume file
 * 2. Form submission triggers handleAnalyze()
 * 3. handleAnalyze() executes multi-step pipeline:
 *    a. Upload resume to Puter storage
 *    b. Convert PDF to image using PDF.js
 *    c. Upload image to storage
 *    d. Send resume to Claude AI with job context
 *    e. Parse JSON response (remove markdown)
 *    f. Store all data in KV database
 *    g. Redirect to /resume/{id}
 * 4. Each step updates statusMessage for user feedback
 * 5. Errors caught at each step with descriptive messages
 *
 * Why complex pipeline?: Need multiple services working together
 * - Puter.js for storage
 * - PDF.js for image conversion
 * - Claude AI for analysis
 * - KV store for persistence
 */
const upload = () => {
  // Destructure Puter services from Zustand store
  const { auth, isLoading, fs, ai, kv } = usePuterStore();

  // State: Whether analysis is currently running
  // Controls visibility of form vs status display
  const [isProcessing, setIsProcessing] = useState(false);

  // State: Current status message to show user
  // Updated at each step of analysis pipeline
  // Examples: "Uploading...", "Converting...", "Analyzing...", etc
  const [statusMessage, setStatusMessage] = useState("");

  // State: Selected resume file from FileUploader
  // Used in handleAnalyze to send to AI
  const [file, setFile] = useState<File | null>(null);

  // Get navigation function for redirecting to result page
  const navigate = useNavigate();

  /**
   * handleAnalyze Function
   *
   * Purpose: Execute complete resume analysis pipeline
   * Called when user submits form
   *
   * Parameters:
   * - companyName: Company name from form
   * - jobTitle: Job title from form
   * - jobDescription: Job description from form
   * - file: Resume PDF file selected by user
   *
   * What it does:
   * - Coordinates all services to analyze resume
   * - Updates status message at each step
   * - Catches errors gracefully with informative messages
   * - Stores results in database
   * - Redirects to detail page on success
   *
   * Pipeline Steps (in order):
   * 1. Upload resume PDF → get resumePath
   * 2. Convert PDF to image → get imagePath
   * 3. Upload image → verify upload
   * 4. Generate UUID for this analysis
   * 5. Create data object with metadata
   * 6. Store initial data in KV
   * 7. Send to Claude AI for analysis
   * 8. Parse JSON response (remove markdown)
   * 9. Add feedback to data object
   * 10. Update KV with complete data
   * 11. Navigate to /resume/{uuid}
   *
   * Error Handling:
   * - Each step has null/error check
   * - Descriptive messages for each error type
   * - setIsProcessing(false) on any error to show form again
   * - console.error for debugging
   */
  const handleAnalyze = async ({
    companyName,
    jobTitle,
    jobDescription,
    file,
  }: {
    companyName: string;
    jobTitle: string;
    jobDescription: string;
    file: File;
  }) => {
    try {
      // Mark processing started
      setIsProcessing(true);

      // ===== STEP 1: Upload Resume PDF =====
      // Why: Store PDF in Puter.js file system for retrieval
      setStatusMessage("Uploading your resume...");
      const uploadedFile = await fs.upload([file]);

      // Check if upload succeeded
      if (!uploadedFile) {
        // fs.upload() returns null if upload fails
        setStatusMessage("Failed to upload file. Please try again.");
        setIsProcessing(false);
        return;
      }

      // ===== STEP 2: Convert PDF to Image =====
      // Why: Need image preview for resume card display
      // convertPdfToImage returns { file, error } object
      setStatusMessage("Converting resume to image...");
      const imageFile = await convertPdfToImage(file);

      // Check if conversion succeeded
      if (!imageFile.file) {
        // Conversion failed, get error message
        const errorMsg = imageFile.error || "Failed to convert PDF to image";
        console.error("PDF conversion error:", errorMsg);
        setStatusMessage(`Error: ${errorMsg}`);
        setIsProcessing(false);
        return;
      }

      // ===== STEP 3: Upload Image =====
      // Why: Store image in Puter.js for display in resume card
      setStatusMessage("Uploading the image...");
      const uploadedImage = await fs.upload([imageFile.file]);

      // Check if image upload succeeded
      if (!uploadedImage) {
        setStatusMessage("Error: Failed to upload image");
        setIsProcessing(false);
        return;
      }

      // ===== STEP 4: Prepare Data Object =====
      // Why: Create record to store all metadata about this analysis
      setStatusMessage("Preparing data...");

      // Generate unique ID for this resume analysis
      const uuid = generateUUID();

      // Create data object with all metadata
      const data = {
        id: uuid, // Unique identifier
        resumePath: uploadedFile.path, // Path to uploaded PDF
        imagePath: uploadedImage.path, // Path to preview image
        companyName, // User input: company name
        jobTitle, // User input: job title
        jobDescription, // User input: job description
        feedback: "", // Will be filled with AI feedback
      };

      // Store initial data (before AI analysis)
      // Why: Ensure data persists even if AI step fails
      await kv.set(`resume:${uuid}`, JSON.stringify(data));

      // ===== STEP 5: Send to AI for Analysis =====
      // Why: Get AI-powered feedback on resume
      // ai.feedback() sends resume to Claude with job context
      setStatusMessage("Analyzing...");

      // Call AI with resume path and prepared instructions
      // prepareInstructions() creates system prompt with job context
      const feedback = await ai.feedback(
        uploadedFile.path,
        prepareInstructions({ jobTitle, jobDescription }),
      );

      // Check if AI analysis succeeded
      if (!feedback) {
        setStatusMessage("Error: Failed to analyze resume");
        setIsProcessing(false);
        return;
      }

      // ===== STEP 6: Parse AI Response =====
      // Why: Extract JSON from AI response (may be wrapped in markdown)
      // AI sometimes returns: ```json\n{...}\n```
      // Need to extract just the JSON part

      // Get text content from AI response
      // feedback.message.content can be string or array of content blocks
      const feedbackText =
        typeof feedback.message.content === "string"
          ? feedback.message.content
          : feedback.message.content[0].text;

      // Remove markdown code block markers
      // Regex removes: ```json, ```, and newlines
      // Why necessary?: AI model sometimes wraps JSON in markdown
      // This ensures we have clean JSON to parse
      const cleanedFeedback = feedbackText
        .replace(/```json\n?/g, "") // Remove ```json marker
        .replace(/```\n?/g, "") // Remove ``` marker
        .trim(); // Remove whitespace

      // ===== STEP 7: Store AI Feedback =====
      // Why: Parse JSON and add to data object for storage
      data.feedback = JSON.parse(cleanedFeedback);

      // Update KV store with complete analysis
      await kv.set(`resume:${uuid}`, JSON.stringify(data));

      // Show success message
      setStatusMessage("Analysis complete, redirecting...");

      // Log for debugging
      console.log(data);

      // ===== STEP 8: Redirect to Results =====
      // Why: Show user the analysis results on detail page
      navigate(`/resume/${uuid}`);
    } catch (error) {
      // Error handling for entire pipeline
      // Why catch here?: Any step failure should show error message
      console.error("Analysis error:", error);

      // Show user-friendly error message
      // If error object exists, use message. Otherwise generic message.
      setStatusMessage(
        `Error: ${error instanceof Error ? error.message : "An unexpected error occurred"}`,
      );

      // Stop processing to show form again
      setIsProcessing(false);
    }
  };

  /**
   * handleFileSelect Callback
   *
   * Purpose: Update file state when user selects resume in FileUploader
   * Called by: FileUploader component's onFileSelect prop
   *
   * What it does:
   * - Stores selected file in state
   * - File is used in handleAnalyze when form submitted
   *
   * Why separate handler?: Decouples FileUploader component from form
   * Allows FileUploader to be reusable in different contexts
   */
  const handleFileSelect = (file: File | null) => {
    setFile(file);
  };

  /**
   * handleSubmit Function
   *
   * Purpose: Handle form submission
   * Triggered: When user clicks "Analyze Resume" button
   *
   * What it does:
   * 1. Prevent default form submission (e.preventDefault())
   * 2. Get form element
   * 3. Extract form field values using FormData API
   * 4. Validate file is selected
   * 5. Call handleAnalyze with all data
   *
   * Why FormData?: Native way to collect all form inputs at once
   * Why name attributes on inputs?: FormData uses name to extract values
   * Example: <input name="company-name" /> → formData.get("company-name")
   */
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    // Prevent browser default form submission
    // Why: We handle submission with JavaScript
    e.preventDefault();

    // Get form element from event
    const form = e.currentTarget.closest("form");
    if (!form) return;

    // Use FormData API to collect all form values
    // Automatically extracts values from all inputs/textareas by name attribute
    const formData = new FormData(form);

    // Extract individual field values
    const companyName = formData.get("company-name") as string;
    const jobTitle = formData.get("job-title") as string;
    const jobDescription = formData.get("job-description") as string;

    // Validate file is selected
    if (!file) return;

    // Call analysis pipeline with all data
    handleAnalyze({ companyName, jobTitle, jobDescription, file });
  };

  return (
    // Main page container
    // bg-[url(...)]: Background image
    // bg-cover: Image covers full screen
    <main className="bg-[url('/images/bg-main.svg')] bg-cover">
      {/* Navigation bar */}
      <Navbar />

      {/* Main content section */}
      {/* main-section: Custom CSS class for max-width and padding */}
      <section className="main-section">
        {/* Page heading section */}
        {/* page-heading: Custom CSS for styling */}
        <div className="page-heading">
          {/* Main title */}
          <h1>Upload Your Resume</h1>

          {/* Conditional content based on processing state */}
          {isProcessing ? (
            // PROCESSING STATE: Show status message and animated GIF
            // User sees feedback while analysis is running
            <div className="flex flex-col items-center w-full">
              {/* Current status message */}
              {/* Updated at each pipeline step */}
              {/* mb-4: Bottom margin for spacing from GIF */}
              <h2 className="text-gray-600 mb-4">{statusMessage}</h2>

              {/* Loading animation GIF */}
              {/* resume-scan.gif: Custom animated GIF showing resume scanning */}
              {/* w-90 h-90: Custom width/height (360px square) */}
              {/* object-contain: Maintains aspect ratio, fits in container */}
              <img
                src="./images/resume-scan.gif"
                className="w-90 h-90 object-contain"
                alt=""
              />
            </div>
          ) : (
            // NORMAL STATE: Show subtitle
            // Visible when not processing
            <h2 className="text-gray-600">
              Upload your resume to get AI-powered feedback and insights
            </h2>
          )}
        </div>

        {/* Upload form - only show when not processing */}
        {/* While processing, user sees status message instead */}
        {!isProcessing && (
          <form
            id="upload-form"
            onSubmit={handleSubmit}
            // flex flex-col gap-4: Vertical layout with spacing between fields
            // w-full max-w-md: Full width up to 448px max width
            className="flex flex-col gap-4 w-full max-w-md"
          >
            {/* FIELD 1: Company Name */}
            {/* form-div: Custom CSS for consistent field styling */}
            <div className="form-div">
              {/* Label linked to input via htmlFor */}
              <label htmlFor="company-name">Company name</label>
              {/* Input with name matching formData extraction */}
              <input
                type="text"
                id="company-name"
                name="company-name"
                placeholder="Company Name"
              />
            </div>

            {/* FIELD 2: Job Title */}
            <div className="form-div">
              <label htmlFor="job-title">Job title</label>
              <input
                type="text"
                id="job-title"
                name="job-title"
                placeholder="Job Title"
              />
            </div>

            {/* FIELD 3: Job Description */}
            {/* Why textarea?: Need multi-line text for description */}
            {/* rows={5}: Shows 5 lines by default, expandable */}
            <div className="form-div">
              <label htmlFor="job-description">Job description</label>
              <textarea
                id="job-description"
                name="job-description"
                placeholder="Job Description"
                rows={5}
              />
            </div>

            {/* FIELD 4: File Upload */}
            {/* FileUploader component with callback */}
            {/* onFileSelect callback updates file state */}
            <div className="form-div">
              <label htmlFor="uploader">Choose the file to upload</label>
              <FileUploader onFileSelect={handleFileSelect} />
            </div>

            {/* Submit button */}
            {/* type="submit": Triggers form onSubmit */}
            {/* Calls handleSubmit → handleAnalyze pipeline */}
            <button type="submit" className="primary-button">
              Analyze Resume
            </button>
          </form>
        )}
      </section>
    </main>
  );
};

// Export component as default route
export default upload;
