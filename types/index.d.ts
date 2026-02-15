/**
 * Global Type Definitions - Resume Data Structures
 *
 * Purpose: Define TypeScript interfaces for resume and feedback data
 * Location: types/index.d.ts (global type definitions)
 *
 * What it does:
 * - Defines Resume interface (core data model)
 * - Defines Feedback interface (AI analysis results)
 * - Provides type safety across entire app
 * - Used by components, routes, and backend services
 *
 * Why separate file?:
 * - Types used globally across app
 * - Centralized type definitions
 * - Easy to update data structure
 * - d.ts extension: Global scope (no import needed)
 *
 * Data flow:
 * 1. User uploads PDF → Resume created
 * 2. PDF sent to Claude AI → Feedback generated
 * 3. Feedback stored in KV database
 * 4. Components display data using these types
 *
 * Type safety:
 * - All properties have defined types
 * - Prevents runtime errors
 * - IDE autocomplete support
 * - Compile-time type checking
 */

/**
 * Resume Interface
 *
 * Purpose: Represents a single resume object
 * Used: Storing and displaying user resumes
 *
 * Data structure:
 * {
 *   id: unique identifier
 *   metadata: company, job title (optional)
 *   files: image preview, PDF file paths
 *   feedback: detailed AI analysis results
 * }
 *
 * Properties:
 */
interface Resume {
  /**
   * id: string
   *
   * Purpose: Unique identifier for resume
   * Format: UUID (36 characters, lowercase hex)
   * Example: "550e8400-e29b-41d4-a716-446655440000"
   *
   * Used for:
   * - File naming convention
   * - KV database key
   * - Navigation parameters
   * - Data linking
   *
   * Generated: uuid() function in utils.ts
   * Stored: In KV database and file paths
   */
  id: string;

  /**
   * companyName?: string (OPTIONAL)
   *
   * Purpose: Company/organization name on resume
   * Type: Optional (may not be provided)
   *
   * Usage:
   * - Display in resume card
   * - Metadata for user reference
   * - Help identify which resume is which
   * - Not used for analysis
   *
   * Why optional?:
   * - Freelancers may not have company
   * - Resume templates vary
   * - Data extraction is manual/optional
   */
  companyName?: string;

  /**
   * jobTitle?: string (OPTIONAL)
   *
   * Purpose: Current/applied job title
   * Type: Optional
   *
   * Usage:
   * - Display in resume card
   * - Context for AI analysis (if provided)
   * - User reference (which role was this for)
   * - Metadata
   *
   * Why optional?:
   * - Multiple resumes for different roles
   * - Not always on document
   * - Can be provided separately in form
   */
  jobTitle?: string;

  /**
   * imagePath: string
   *
   * Purpose: Path to resume preview image
   * Format: File path or URL
   * Example: "/resume-preview-550e8400.png"
   *
   * How it's created:
   * 1. PDF uploaded and stored
   * 2. pdf2img.ts converts first page to PNG
   * 3. Image stored in Puter FS
   * 4. Path saved here
   *
   * Used for:
   * - ResumeCard component (thumbnail)
   * - Visual preview on homepage
   * - Load image on resume.tsx
   *
   * Why image?:
   * - Shows user what they uploaded
   * - Easier to identify resumes
   * - Better UX than generic icons
   * - Quick visual reference
   */
  imagePath: string;

  /**
   * resumePath: string
   *
   * Purpose: Path to original PDF file
   * Format: File path in Puter FS
   * Example: "/resumes/550e8400-resume.pdf"
   *
   * How it's stored:
   * 1. User uploads PDF
   * 2. FileUploader component sends file
   * 3. Puter FS stores at this path
   * 4. Path saved here
   *
   * Used for:
   * - Loading PDF for display (resume.tsx)
   * - Sending to Claude AI (feedback function)
   * - Retrieving for re-analysis
   *
   * Why store path?:
   * - Can retrieve file anytime
   * - Re-analyze with different contexts
   * - Show original to user
   * - Persistent storage reference
   */
  resumePath: string;

  /**
   * feedback: Feedback
   *
   * Purpose: AI-generated analysis and recommendations
   * Type: Feedback interface (complex nested structure)
   *
   * Content:
   * - Overall score (0-100)
   * - 4 category scores and tips
   * - Good practices and improvements
   * - Detailed explanations
   *
   * How it's generated:
   * 1. User provides job context (optional)
   * 2. Resume PDF sent to Claude AI
   * 3. AI analyzes and scores
   * 4. Returns JSON feedback
   * 5. Stored here
   *
   * Used for:
   * - Summary component (overall score)
   * - Details component (category breakdown)
   * - ATS compatibility section
   * - Accordian with suggestions
   *
   * Structure: See Feedback interface below
   */
  feedback: Feedback;
}

/**
 * Feedback Interface
 *
 * Purpose: Represents AI analysis results for a resume
 * Used: Detailed feedback display and recommendations
 *
 * Structure:
 * - 1 overall score
 * - 4 category scores (ATS, Tone, Content, Structure, Skills)
 * - Each category has tips (good + improve)
 * - Each tip has explanation (except ATS)
 *
 * Data hierarchy:
 * Feedback
 *  ├─ overallScore: 78 (out of 100)
 *  ├─ ATS: { score: 82, tips: [...] }
 *  ├─ toneAndStyle: { score: 75, tips: [...] }
 *  ├─ content: { score: 80, tips: [...] }
 *  ├─ structure: { score: 72, tips: [...] }
 *  └─ skills: { score: 85, tips: [...] }
 *
 * Design rationale:
 * - 4 categories cover main resume aspects
 * - Each has actionable tips
 * - Tips marked as "good" or "improve"
 * - Multiple tips per category for depth
 */
interface Feedback {
  /**
   * overallScore: number
   *
   * Purpose: Overall resume quality score
   * Range: 0-100
   *
   * Calculation:
   * - Average of 5 category scores
   * - Weighted by importance
   * - Generated by Claude AI
   *
   * Display:
   * - Shows in Summary component
   * - Large ScoreGauge at top
   * - Color-coded (green/yellow/red)
   *
   * Interpretation:
   * - 80+: Excellent (ready to submit)
   * - 60-79: Good (has room for improvement)
   * - <60: Needs work (major improvements needed)
   */
  overallScore: number;

  /**
   * ATS: { score: number, tips: Tip[] }
   *
   * Purpose: ATS (Applicant Tracking System) compatibility
   * What is ATS?:
   * - Software that screens resumes automatically
   * - Used by recruiters to filter applications
   * - Scans for keywords, formatting, structure
   * - Can reject resumes before human review
   *
   * Score meaning:
   * - How well resume passes through ATS systems
   * - Higher = better chance of human review
   * - Considers formatting, keywords, structure
   *
   * Tips:
   * - Keyword optimization suggestions
   * - Formatting tips for ATS parsing
   * - Structure improvements
   *
   * Display:
   * - ATS component (separate section)
   * - Shows score and key tips
   * - Usually has 2-3 actionable suggestions
   */
  ATS: {
    score: number;
    tips: {
      type: "good" | "improve";
      tip: string;
    }[];
  };

  /**
   * toneAndStyle: { score: number, tips: DetailedTip[] }
   *
   * Purpose: Writing tone and presentation style
   * What it analyzes:
   * - Professional vs casual language
   * - Consistency in voice
   * - Grammar and spelling
   * - Professionalism level
   * - Readability
   *
   * Score meaning:
   * - How professional and polished writing is
   * - Whether tone matches industry
   * - Consistency across document
   *
   * Tips:
   * - Language improvements
   * - Tone adjustments
   * - Grammar fixes
   * - Style suggestions
   *
   * Display:
   * - Details component (expandable section)
   * - Shows tips with explanations
   * - Usually 3-5 suggestions
   *
   * Note: DetailedTip includes explanations
   */
  toneAndStyle: {
    score: number;
    tips: {
      type: "good" | "improve";
      tip: string;
      explanation: string;
    }[];
  };

  /**
   * content: { score: number, tips: DetailedTip[] }
   *
   * Purpose: Resume content quality and relevance
   * What it analyzes:
   * - Achievements vs responsibilities
   * - Quantifiable metrics/results
   * - Relevance to current job market
   * - Value proposition clarity
   * - Completeness of sections
   *
   * Score meaning:
   * - How strong and impactful content is
   * - Whether it shows value/accomplishments
   * - How relevant to target roles
   *
   * Tips:
   * - Add quantifiable results
   * - Focus on achievements
   * - Remove outdated information
   * - Strengthen impact statements
   *
   * Display:
   * - Details component (expandable section)
   * - Shows tips with explanations
   * - Usually 3-5 suggestions
   */
  content: {
    score: number;
    tips: {
      type: "good" | "improve";
      tip: string;
      explanation: string;
    }[];
  };

  /**
   * structure: { score: number, tips: DetailedTip[] }
   *
   * Purpose: Resume organization and layout
   * What it analyzes:
   * - Section organization (clear sections)
   * - Logical flow of information
   * - Information hierarchy
   * - Readability/scannability
   * - Length (1 page for junior, 2 for senior)
   *
   * Score meaning:
   * - How well organized resume is
   * - Easy to scan by recruiter/ATS
   * - Logical grouping of information
   *
   * Tips:
   * - Reorganize sections
   * - Improve spacing/formatting
   * - Remove redundancy
   * - Enhance visual hierarchy
   *
   * Display:
   * - Details component (expandable section)
   * - Shows tips with explanations
   * - Usually 2-4 suggestions
   */
  structure: {
    score: number;
    tips: {
      type: "good" | "improve";
      tip: string;
      explanation: string;
    }[];
  };

  /**
   * skills: { score: number, tips: DetailedTip[] }
   *
   * Purpose: Technical and soft skills presentation
   * What it analyzes:
   * - Relevance of skills listed
   * - Current market demand
   * - Proficiency levels (if shown)
   * - Mix of hard/soft skills
   * - Alignment with job descriptions
   *
   * Score meaning:
   * - How well skills are presented
   * - Whether they match market trends
   * - Relevance to target positions
   *
   * Tips:
   * - Add in-demand technologies
   * - Remove outdated skills
   * - Better organize skills
   * - Add proficiency levels
   * - Align with target roles
   *
   * Display:
   * - Details component (expandable section)
   * - Shows tips with explanations
   * - Usually 3-5 suggestions
   *
   * Priority: Often most critical feedback
   * Skills are top factor for hiring
   */
  skills: {
    score: number;
    tips: {
      type: "good" | "improve";
      tip: string;
      explanation: string;
    }[];
  };
}
