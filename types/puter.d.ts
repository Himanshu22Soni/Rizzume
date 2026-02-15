/**
 * Puter.js Type Definitions
 *
 * Purpose: Define TypeScript interfaces for Puter.js API
 * Location: types/puter.d.ts (global type definitions)
 *
 * What it does:
 * - Defines types for Puter.js backend services
 * - Provides type safety for API calls
 * - Used in puter.ts service wrapper
 * - Helps with IDE autocomplete
 *
 * Services covered:
 * 1. File System (FS): FSItem, file operations
 * 2. Authentication: PuterUser, auth status
 * 3. Key-Value Store (KV): KVItem, data storage
 * 4. AI Chat: ChatMessage, ChatMessageContent, PuterChatOptions
 * 5. AI Response: AIResponse, API responses
 *
 * Why separate file?:
 * - Puter types are external API
 * - Keep app types (types/index.d.ts) separate
 * - Better organization
 * - Easier to update when Puter API changes
 *
 * Integration:
 * - Used in app/lib/puter.ts
 * - Service wrapper uses these types
 * - Components get type-safe Puter calls
 * - Prevents runtime errors
 */

/**
 * FSItem Interface
 *
 * Purpose: Represents a file or folder in Puter filesystem
 * Used: Puter file system operations
 *
 * What it represents:
 * - Single file or directory entry
 * - Contains metadata and permissions
 * - Similar to inode in Unix systems
 *
 * Data structure example:
 * {
 *   id: "abc123",
 *   name: "resume.pdf",
 *   path: "/home/user/resumes/resume.pdf",
 *   is_dir: false,
 *   size: 245680,
 *   created: 1700000000000,
 *   ...
 * }
 */
interface FSItem {
  /**
   * id: string
   * Unique identifier for this file/folder
   * Used internally by Puter
   * Example: "abc123xyz789"
   */
  id: string;

  /**
   * uid: string
   * User ID who owns this file
   * Links file to user account
   * Example: "user@example.com"
   */
  uid: string;

  /**
   * name: string
   * Filename or folder name (without path)
   * Examples: "resume.pdf", "Documents", "my-file.txt"
   * Used for display and reference
   */
  name: string;

  /**
   * path: string
   * Full file path from root
   * Examples: "/home/user/resume.pdf"
   * Used to access/retrieve file
   * Unique identifier in filesystem
   */
  path: string;

  /**
   * is_dir: boolean
   * True if this is a directory/folder
   * False if this is a file
   * Determines how to interact with it
   * Example: is_dir = false means it's a file
   */
  is_dir: boolean;

  /**
   * parent_id: string
   * ID of parent directory
   * Links to parent folder
   * Useful for navigation
   */
  parent_id: string;

  /**
   * parent_uid: string
   * User ID of parent directory owner
   * May differ from current file owner
   */
  parent_uid: string;

  /**
   * created: number
   * Timestamp when file was created
   * Milliseconds since Unix epoch
   * Example: 1700000000000
   */
  created: number;

  /**
   * modified: number
   * Timestamp of last modification
   * Changes when file content updates
   * Used to check if file changed
   */
  modified: number;

  /**
   * accessed: number
   * Timestamp of last access
   * Updated when file is read/opened
   * Shows file usage patterns
   */
  accessed: number;

  /**
   * size: number | null
   * File size in bytes
   * Null for directories (dynamic size)
   * Examples: 245680 (bytes), 0 (empty file)
   * Used for storage management
   */
  size: number | null;

  /**
   * writable: boolean
   * True if user can write/modify file
   * False if read-only
   * Determines if upload/delete allowed
   */
  writable: boolean;
}

/**
 * PuterUser Interface
 *
 * Purpose: Represents authenticated user
 * Used: After successful OAuth login
 *
 * What it contains:
 * - User identification (uuid)
 * - Display name (username)
 *
 * When retrieved:
 * - checkAuthStatus() returns this
 * - After user logs in via OAuth
 * - Stored in Zustand store.user
 *
 * Example:
 * {
 *   uuid: "user123abc",
 *   username: "John Doe"
 * }
 */
interface PuterUser {
  /**
   * uuid: string
   * Unique user identifier
   * Permanent across sessions
   * Used as key for user data
   * Example: "550e8400-e29b-41d4-a716-446655440000"
   */
  uuid: string;

  /**
   * username: string
   * User's display name
   * Shown in UI (navbar, etc)
   * Example: "john_doe" or "John Doe"
   * May be email or custom username
   */
  username: string;
}

/**
 * KVItem Interface
 *
 * Purpose: Key-value pair for data storage
 * Used: Storing and retrieving resume feedback
 *
 * Simple data structure:
 * - key: identifier/name
 * - value: stored data (JSON as string)
 *
 * Usage in Rizzume:
 * - key: resume ID (uuid)
 * - value: Feedback object as JSON string
 *
 * Example:
 * {
 *   key: "550e8400-e29b-41d4-a716-446655440000",
 *   value: '{"overallScore": 78, "ATS": {...}}'
 * }
 */
interface KVItem {
  /**
   * key: string
   * Unique identifier for this data
   * Used to retrieve value later
   * Examples: "resume-uuid", "user-preferences"
   * In Rizzume: Resume UUID
   */
  key: string;

  /**
   * value: string
   * Stored data as string
   * Usually JSON serialized
   * Retrieved as string, must parse JSON
   * Example: '{"score": 78, "tips": [...]}'
   */
  value: string;
}

/**
 * ChatMessageContent Interface
 *
 * Purpose: Flexible content for chat messages
 * Used: Puter AI chat API
 *
 * Why union type?:
 * - Can send text or files to AI
 * - Files sent to Claude for analysis
 * - Text for prompts/questions
 * - Flexible content type
 *
 * Example - Text:
 * { type: "text", text: "Analyze this resume" }
 *
 * Example - File:
 * { type: "file", puter_path: "/resume.pdf" }
 */
interface ChatMessageContent {
  /**
   * type: "file" | "text"
   * Indicates content type
   * "file": puter_path is used
   * "text": text field is used
   */
  type: "file" | "text";

  /**
   * puter_path?: string (OPTIONAL)
   * Path to file in Puter FS
   * Used when type="file"
   * Example: "/resumes/resume.pdf"
   * AI can analyze files directly
   */
  puter_path?: string;

  /**
   * text?: string (OPTIONAL)
   * Text content
   * Used when type="text"
   * Can be prompt, question, or instruction
   * Example: "Score this resume out of 100"
   */
  text?: string;
}

/**
 * ChatMessage Interface
 *
 * Purpose: Single message in conversation with AI
 * Used: Puter AI chat API
 *
 * Structure:
 * - role: Who sent it (user/assistant/system)
 * - content: What they said (string or file+text)
 *
 * Conversation flow:
 * 1. system: Sets AI behavior/instructions
 * 2. user: Human message/request
 * 3. assistant: AI response
 * 4. user: Follow-up question
 * 5. ... (continues)
 *
 * In Rizzume:
 * - system: Resume analysis instructions
 * - user: Resume file + job context
 * - assistant: Feedback JSON
 */
interface ChatMessage {
  /**
   * role: "user" | "assistant" | "system"
   * Identifies message sender
   *
   * "system":
   * - Sets AI behavior and rules
   * - System prompt (instructions)
   * - Only sent once at start
   * - Example: "You are a resume expert"
   *
   * "user":
   * - Human message/request
   * - Ask questions or provide data
   * - Example: "Analyze this resume"
   *
   * "assistant":
   * - AI response
   * - Returned from Claude
   * - Contains analysis/feedback
   */
  role: "user" | "assistant" | "system";

  /**
   * content: string | ChatMessageContent[]
   * Message body - flexible format
   *
   * Can be:
   * 1. String: Simple text message
   *    Example: "Analyze this"
   *
   * 2. Array of ChatMessageContent:
   *    Mix of text and files
   *    Example: [
   *      { type: "text", text: "Analyze this resume" },
   *      { type: "file", puter_path: "/resume.pdf" }
   *    ]
   *
   * Multiple contents allow complex requests
   * Send file + text together to AI
   */
  content: string | ChatMessageContent[];
}

/**
 * PuterChatOptions Interface
 *
 * Purpose: Configuration options for AI chat calls
 * Used: Puter AI service calls
 *
 * All fields are optional (have defaults)
 * Customize behavior and response quality
 *
 * Example:
 * {
 *   model: "claude-3-haiku-20240307",
 *   max_tokens: 2048,
 *   temperature: 0.7
 * }
 */
interface PuterChatOptions {
  /**
   * model?: string
   * Which AI model to use
   * Default: Latest available
   * In Rizzume: "claude-3-haiku-20240307"
   *
   * Model options:
   * - claude-3-haiku: Fastest, cheapest
   * - claude-3-sonnet: Balanced
   * - claude-3-opus: Most powerful
   *
   * Haiku chosen for:
   * - Speed (resume analysis)
   * - Cost (scalability)
   * - Quality (resume expertise)
   */
  model?: string;

  /**
   * stream?: boolean
   * Stream response or wait for full response
   * true: Token-by-token streaming
   * false: Wait for full response
   * Default: false
   *
   * For Rizzume:
   * - Usually false (want full JSON)
   * - Streaming for chat interfaces
   * - Set false for analysis
   */
  stream?: boolean;

  /**
   * max_tokens?: number
   * Maximum response length
   * Prevents runaway responses
   * In Rizzume: Usually 2048
   *
   * Considerations:
   * - Resume feedback needs detail
   * - 2048 tokens ~ 1500 words
   * - Sufficient for all categories
   */
  max_tokens?: number;

  /**
   * temperature?: number
   * Creativity level (0-2)
   * 0: Deterministic, factual
   * 1: Default, balanced
   * 2: Creative, random
   *
   * For Rizzume:
   * - Use 0.7 (slightly creative)
   * - Consistent analysis results
   * - Natural language phrasing
   * - Not too random
   */
  temperature?: number;

  /**
   * tools?: { ... }
   * Function calling tools
   * Allows AI to call functions
   *
   * Structure:
   * {
   *   type: "function",
   *   function: [{
   *     name: string,
   *     description: string,
   *     parameters: { ... }
   *   }]
   * }
   *
   * For Rizzume:
   * - Not used currently
   * - Resume analysis is simple
   * - Direct text response sufficient
   */
  tools?: {
    type: "function";
    function: {
      name: string;
      description: string;
      parameters: { type: string; properties: {} };
    }[];
  };
}

/**
 * AIResponse Interface
 *
 * Purpose: Response from Puter AI chat service
 * Used: Return value from AI calls
 *
 * Contains:
 * - AI-generated content
 * - Usage statistics
 * - Metadata
 *
 * Typical structure:
 * {
 *   message: { content: "The AI response" },
 *   usage: { tokens used }
 * }
 *
 * In puter.ts:
 * - Extract message.content
 * - Parse JSON from content
 * - Return to components
 */
interface AIResponse {
  /**
   * index: number
   * Response index in batch
   * Usually 0 for single request
   */
  index: number;

  /**
   * message: { ... }
   * The actual AI message
   * Contains role and content
   */
  message: {
    /**
     * role: string
     * Usually "assistant"
     * Indicates AI response
     */
    role: string;

    /**
     * content: string | any[]
     * AI-generated text
     * For Rizzume: JSON feedback string
     * Must parse JSON from this
     */
    content: string | any[];

    /**
     * refusal: null | string
     * Refusal reason if AI refuses
     * null = not refused
     * string = reason for refusal
     * For Rizzume: Usually null
     */
    refusal: null | string;

    /**
     * annotations: any[]
     * Additional metadata
     * Usually empty array
     * For compliance/audit
     */
    annotations: any[];
  };

  /**
   * logprobs: null | any
   * Log probabilities (token scores)
   * For analysis/debugging
   * null = not requested
   * For Rizzume: Usually null
   */
  logprobs: null | any;

  /**
   * finish_reason: string
   * Why response ended
   * "stop": Normal completion
   * "length": Hit max_tokens
   * "tool_calls": Used function
   * For Rizzume: Usually "stop"
   */
  finish_reason: string;

  /**
   * usage: { ... }[]
   * Token usage statistics
   * Array of usage objects
   * Track cost and performance
   */
  usage: {
    /**
     * type: string
     * Type of usage tracked
     * "tokens" or other metrics
     */
    type: string;

    /**
     * model: string
     * Which model was used
     * Example: "claude-3-haiku-20240307"
     * Needed for billing
     */
    model: string;

    /**
     * amount: number
     * Quantity of usage
     * Token count or request count
     * Example: 450 tokens used
     */
    amount: number;

    /**
     * cost: number
     * Estimated cost in dollars
     * For budgeting/monitoring
     * Very small for Haiku
     * Example: 0.00068
     */
    cost: number;
  }[];

  /**
   * via_ai_chat_service: boolean
   * Whether AI chat service was used
   * true: Used Puter AI chat
   * false: Used direct API
   * For Rizzume: Usually true
   */
  via_ai_chat_service: boolean;
}
