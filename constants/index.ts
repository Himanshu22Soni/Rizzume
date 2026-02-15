/**
 * Constants and Configuration File
 *
 * Purpose: Centralize all hardcoded data and configuration
 * Location: constants/index.ts
 *
 * What it contains:
 * 1. resumes: Sample resume data for demo/homepage
 * 2. AIResponseFormat: TypeScript interface for AI feedback structure
 * 3. prepareInstructions: Function creating AI prompt with job context
 *
 * Why separate file?:
 * - Easy to modify data without touching code
 * - Single source of truth for data structures
 * - Can be easily replaced with API calls
 * - Clean separation of concerns
 *
 * Design Philosophy:
 * - Keep business logic and data separate
 * - Make data structure changes easy
 * - Provide type definitions alongside data
 */

/**
 * Sample Resumes Array
 *
 * Purpose: Provide demo/sample data for homepage display
 * Used: In home.tsx to show resumes grid
 *
 * What it contains:
 * - Array of Resume objects with metadata and analysis
 * - Each resume has company, job, image, PDF path
 * - Includes sample feedback structure
 *
 * Current state:
 * - Contains 6 sample resumes (Google, Microsoft, Apple x2)
 * - All feedback scores set to 90 (placeholder)
 * - Mock image and PDF paths
 *
 * Why sample data?:
 * - Allows testing without uploading real resumes
 * - Shows app functionality immediately
 * - Can be displayed on home page
 *
 * In production:
 * - Replace with database query
 * - Fetch from Puter KV store
 * - User only sees their own resumes
 *
 * Structure: Resume interface
 * - id: Unique identifier (string)
 * - companyName: Company applying to
 * - jobTitle: Position applied for
 * - imagePath: URL to resume preview image
 * - resumePath: URL to PDF file
 * - feedback: Feedback object with scores and tips
 */
export const resumes: Resume[] = [
  {
    id: "1",
    companyName: "Google",
    jobTitle: "Frontend Developer",
    imagePath: "/images/resume_01.png",
    resumePath: "/resumes/resume-1.pdf",
    feedback: {
      overallScore: 85,
      ATS: {
        score: 90,
        tips: [],
      },
      toneAndStyle: {
        score: 90,
        tips: [],
      },
      content: {
        score: 90,
        tips: [],
      },
      structure: {
        score: 90,
        tips: [],
      },
      skills: {
        score: 90,
        tips: [],
      },
    },
  },
  {
    id: "2",
    companyName: "Microsoft",
    jobTitle: "Cloud Engineer",
    imagePath: "/images/resume_02.png",
    resumePath: "/resumes/resume-2.pdf",
    feedback: {
      overallScore: 55,
      ATS: {
        score: 90,
        tips: [],
      },
      toneAndStyle: {
        score: 90,
        tips: [],
      },
      content: {
        score: 90,
        tips: [],
      },
      structure: {
        score: 90,
        tips: [],
      },
      skills: {
        score: 90,
        tips: [],
      },
    },
  },
  {
    id: "3",
    companyName: "Apple",
    jobTitle: "iOS Developer",
    imagePath: "/images/resume_03.png",
    resumePath: "/resumes/resume-3.pdf",
    feedback: {
      overallScore: 75,
      ATS: {
        score: 90,
        tips: [],
      },
      toneAndStyle: {
        score: 90,
        tips: [],
      },
      content: {
        score: 90,
        tips: [],
      },
      structure: {
        score: 90,
        tips: [],
      },
      skills: {
        score: 90,
        tips: [],
      },
    },
  },
  {
    id: "4",
    companyName: "Google",
    jobTitle: "Frontend Developer",
    imagePath: "/images/resume_01.png",
    resumePath: "/resumes/resume-1.pdf",
    feedback: {
      overallScore: 85,
      ATS: {
        score: 90,
        tips: [],
      },
      toneAndStyle: {
        score: 90,
        tips: [],
      },
      content: {
        score: 90,
        tips: [],
      },
      structure: {
        score: 90,
        tips: [],
      },
      skills: {
        score: 90,
        tips: [],
      },
    },
  },
  {
    id: "5",
    companyName: "Microsoft",
    jobTitle: "Cloud Engineer",
    imagePath: "/images/resume_02.png",
    resumePath: "/resumes/resume-2.pdf",
    feedback: {
      overallScore: 55,
      ATS: {
        score: 90,
        tips: [],
      },
      toneAndStyle: {
        score: 90,
        tips: [],
      },
      content: {
        score: 90,
        tips: [],
      },
      structure: {
        score: 90,
        tips: [],
      },
      skills: {
        score: 90,
        tips: [],
      },
    },
  },
  {
    id: "6",
    companyName: "Apple",
    jobTitle: "iOS Developer",
    imagePath: "/images/resume_03.png",
    resumePath: "/resumes/resume-3.pdf",
    feedback: {
      overallScore: 75,
      ATS: {
        score: 90,
        tips: [],
      },
      toneAndStyle: {
        score: 90,
        tips: [],
      },
      content: {
        score: 90,
        tips: [],
      },
      structure: {
        score: 90,
        tips: [],
      },
      skills: {
        score: 90,
        tips: [],
      },
    },
  },
];

/**
 * AI Response Format Definition
 *
 * Purpose: Define expected structure of AI feedback response
 * Usage: Sent to Claude AI as template, shows expected JSON format
 *
 * What it defines:
 * - overallScore: 0-100 rating of entire resume
 * - ATS: Applicant Tracking System compatibility score + tips
 * - toneAndStyle: Professionalism and writing quality score + tips
 * - content: Relevance and accuracy of information score + tips
 * - structure: Organization and formatting score + tips
 * - skills: Proper highlighting of technical skills score + tips
 *
 * Each category has:
 * - score: 0-100 numeric rating
 * - tips: Array of 3-4 actionable feedback items
 *   - type: "good" (doing well) or "improve" (needs work)
 *   - tip: Short title/name of the tip
 *   - explanation: Detailed explanation of the tip
 *
 * Why string format?:
 * - Included in AI prompt for Claude to see structure
 * - Tells AI what JSON to return
 * - Acts as documentation and schema
 * - AI follows this format when responding
 *
 * Why TypeScript interface in string?:
 * - Makes it clear to Claude this is structured data
 * - Provides type hints for the AI
 * - Ensures consistent response format
 */
export const AIResponseFormat = `
      interface Feedback {
      overallScore: number; //max 100
      ATS: {
        score: number; //rate based on ATS suitability
        tips: {
          type: "good" | "improve";
          tip: string; //give 3-4 tips
        }[];
      };
      toneAndStyle: {
        score: number; //max 100
        tips: {
          type: "good" | "improve";
          tip: string; //make it a short "title" for the actual explanation
          explanation: string; //explain in detail here
        }[]; //give 3-4 tips
      };
      content: {
        score: number; //max 100
        tips: {
          type: "good" | "improve";
          tip: string; //make it a short "title" for the actual explanation
          explanation: string; //explain in detail here
        }[]; //give 3-4 tips
      };
      structure: {
        score: number; //max 100
        tips: {
          type: "good" | "improve";
          tip: string; //make it a short "title" for the actual explanation
          explanation: string; //explain in detail here
        }[]; //give 3-4 tips
      };
      skills: {
        score: number; //max 100
        tips: {
          type: "good" | "improve";
          tip: string; //make it a short "title" for the actual explanation
          explanation: string; //explain in detail here
        }[]; //give 3-4 tips
      };
    }`;

/**
 * prepareInstructions Function
 *
 * Purpose: Create AI prompt for Claude with job context
 * Called: In upload.tsx during analysis pipeline
 *
 * Parameters:
 * - jobTitle: Position applying for (e.g., "Senior React Developer")
 * - jobDescription: Job posting details/requirements
 *
 * What it does:
 * 1. Defines Claude's role: "Expert in ATS and resume analysis"
 * 2. Provides analysis instructions and scoring guidance
 * 3. Includes job context (title and description)
 * 4. Specifies expected output format (JSON only)
 * 5. Returns complete prompt string
 *
 * Prompt details:
 * - Tell Claude to be thorough and detailed
 * - Encourage low scores if resume has issues
 * - Explain context matters (job description)
 * - Specify format requirements
 * - Forbid extra text (JSON only)
 *
 * Why context?:
 * - Claude analyzes resume against job requirements
 * - Feedback is tailored to position
 * - ATS tips relevant to specific role
 * - Skills highlighted based on job needs
 *
 * Returns: Complete prompt string ready to send to Claude
 *
 * Example output prompt:
 * "You are an expert in ATS...
 *  The job title is: Senior Frontend Developer
 *  The job description is: [description here]
 *  Provide the feedback using the following format: [JSON format]
 *  Return the analysis as a JSON object, without any other text"
 */
export const prepareInstructions = ({
  jobTitle,
  jobDescription,
}: {
  jobTitle: string;
  jobDescription: string;
}) =>
  `You are an expert in ATS (Applicant Tracking System) and resume analysis.
      Please analyze and rate this resume and suggest how to improve it.
      The rating can be low if the resume is bad.
      Be thorough and detailed. Don't be afraid to point out any mistakes or areas for improvement.
      If there is a lot to improve, don't hesitate to give low scores. This is to help the user to improve their resume.
      If available, use the job description for the job user is applying to to give more detailed feedback.
      If provided, take the job description into consideration.
      The job title is: ${jobTitle}
      The job description is: ${jobDescription}
      Provide the feedback using the following format:
      ${AIResponseFormat}
      Return the analysis as an JSON object, without any other text and without the backticks.
      Do not include any other text or comments.`;
