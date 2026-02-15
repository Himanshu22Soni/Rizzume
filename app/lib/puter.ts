/**
 * Puter.js Integration Store
 *
 * Purpose: Zustand store managing all Puter.js services
 * Services provided:
 * - Authentication (sign-in, sign-out, user management)
 * - File System (upload, read, write, delete files)
 * - AI (chat, image-to-text, resume feedback)
 * - Key-Value Store (persistent data storage)
 *
 * Why Zustand?: Lightweight state management without boilerplate
 * Why Puter.js?: Serverless backend - no server code needed
 *
 * Puter Services:
 * 1. Auth: OAuth sign-in/out with no backend needed
 * 2. FS: Cloud file storage (same user gets same files)
 * 3. AI: Claude Haiku 4.5 for resume analysis
 * 4. KV: Database for storing analysis results
 *
 * All services wrapped for:
 * - Null checking (Puter not loaded yet)
 * - Error handling (user-friendly messages)
 * - React state management (integration with Zustand)
 * - Type safety (full TypeScript support)
 */

// Import Zustand for state management
import { create } from "zustand";

/**
 * Global Type Declaration for Puter.js
 *
 * Purpose: Add Puter.js API to window object types
 * Location: window.puter (injected by Puter.js script)
 *
 * What it declares:
 * - auth: User authentication methods
 * - fs: File system methods
 * - ai: AI and chat methods
 * - kv: Key-value database methods
 *
 * Why declare?: TypeScript needs to know window.puter exists
 * How it works?: Puter.js script injects window.puter at runtime
 *
 * These are raw Puter API methods - wrapped in store functions below
 */
declare global {
  interface Window {
    puter: {
      /**
       * Authentication API
       *
       * getUser(): Get current logged-in user info
       * isSignedIn(): Check if user is authenticated
       * signIn(): Open OAuth dialog for login
       * signOut(): Log out current user
       */
      auth: {
        getUser: () => Promise<PuterUser>;
        isSignedIn: () => Promise<boolean>;
        signIn: () => Promise<void>;
        signOut: () => Promise<void>;
      };

      /**
       * File System API
       *
       * write(path, data): Write file to cloud storage
       * read(path): Read file from cloud storage
       * upload(files): Upload multiple files
       * delete(path): Delete file
       * readdir(path): List files in directory
       *
       * Note: All paths are in user's cloud storage
       * User isolation: Each user only sees their own files
       */
      fs: {
        write: (
          path: string,
          data: string | File | Blob,
        ) => Promise<File | undefined>;
        read: (path: string) => Promise<Blob>;
        upload: (file: File[] | Blob[]) => Promise<FSItem>;
        delete: (path: string) => Promise<void>;
        readdir: (path: string) => Promise<FSItem[] | undefined>;
      };

      /**
       * AI API
       *
       * chat(): Chat with Claude AI model
       * img2txt(): Extract text from images (OCR)
       *
       * Note: Uses Claude Haiku 4.5 (fast, cheap)
       * Model can handle text, files, and images
       * API handles authentication and rate limiting
       */
      ai: {
        chat: (
          prompt: string | ChatMessage[],
          imageURL?: string | PuterChatOptions,
          testMode?: boolean,
          options?: PuterChatOptions,
        ) => Promise<Object>;
        img2txt: (
          image: string | File | Blob,
          testMode?: boolean,
        ) => Promise<string>;
      };

      /**
       * Key-Value Store API
       *
       * get(key): Retrieve value by key
       * set(key, value): Store value with key
       * delete(key): Delete value by key
       * list(pattern): List keys matching pattern
       * flush(): Clear all values
       *
       * Use: Store analysis results permanently
       * Persistence: Data survives page refresh/logout
       * Format: Keys and values are strings (use JSON.stringify)
       */
      kv: {
        get: (key: string) => Promise<string | null>;
        set: (key: string, value: string) => Promise<boolean>;
        delete: (key: string) => Promise<boolean>;
        list: (pattern: string, returnValues?: boolean) => Promise<string[]>;
        flush: () => Promise<boolean>;
      };
    };
  }
}

/**
 * PuterStore Interface
 *
 * Purpose: Define shape of Zustand store
 * Used by: usePuterStore hook for type safety
 *
 * What it contains:
 * - Global state: isLoading, error, puterReady
 * - Auth services: sign-in, sign-out, user management
 * - FS services: file upload, read, delete operations
 * - AI services: chat, feedback analysis, image-to-text
 * - KV services: data persistence (get/set/delete)
 * - Control methods: init(), clearError()
 *
 * States explained:
 * - isLoading: True when any async operation in progress
 * - error: Latest error message, null if no errors
 * - puterReady: True after Puter.js script loads
 *
 * Why separate interface?: Type safety for store definition
 * Why methods in store?: Can access other methods via get()
 */
interface PuterStore {
  // ===== GLOBAL STATE =====
  // True during any async operation (UI shows loading states)
  isLoading: boolean;
  // Latest error message, null if no error
  error: string | null;
  // True after Puter.js script initializes
  puterReady: boolean;

  // ===== AUTHENTICATION NAMESPACE =====
  auth: {
    // Current logged-in user, null if not authenticated
    user: PuterUser | null;
    // Boolean flag for authentication status
    isAuthenticated: boolean;
    // Open OAuth dialog for user login
    signIn: () => Promise<void>;
    // Log out current user and clear auth
    signOut: () => Promise<void>;
    // Fetch fresh user info from backend
    refreshUser: () => Promise<void>;
    // Check current auth status
    checkAuthStatus: () => Promise<boolean>;
    // Get current user object
    getUser: () => PuterUser | null;
  };

  // ===== FILE SYSTEM NAMESPACE =====
  fs: {
    // Write file/data to cloud storage
    write: (
      path: string,
      data: string | File | Blob,
    ) => Promise<File | undefined>;
    // Read file from cloud storage
    read: (path: string) => Promise<Blob | undefined>;
    // Upload multiple files
    upload: (file: File[] | Blob[]) => Promise<FSItem | undefined>;
    // Delete file from cloud storage
    delete: (path: string) => Promise<void>;
    // List files in directory
    readDir: (path: string) => Promise<FSItem[] | undefined>;
  };

  // ===== AI NAMESPACE =====
  ai: {
    // Chat with Claude AI (text/image/file)
    chat: (
      prompt: string | ChatMessage[],
      imageURL?: string | PuterChatOptions,
      testMode?: boolean,
      options?: PuterChatOptions,
    ) => Promise<AIResponse | undefined>;
    // Custom function: Analyze resume with AI
    feedback: (
      path: string,
      message: string,
    ) => Promise<AIResponse | undefined>;
    // Extract text from image (OCR)
    img2txt: (
      image: string | File | Blob,
      testMode?: boolean,
    ) => Promise<string | undefined>;
  };

  // ===== KEY-VALUE STORE NAMESPACE =====
  kv: {
    // Retrieve value by key
    get: (key: string) => Promise<string | null | undefined>;
    // Store key-value pair
    set: (key: string, value: string) => Promise<boolean | undefined>;
    // Delete key-value pair
    delete: (key: string) => Promise<boolean | undefined>;
    // List keys matching pattern
    list: (
      pattern: string,
      returnValues?: boolean,
    ) => Promise<string[] | KVItem[] | undefined>;
    // Clear all key-value pairs
    flush: () => Promise<boolean | undefined>;
  };

  // ===== CONTROL METHODS =====
  // Initialize Puter.js and check auth status
  init: () => void;
  // Clear current error message
  clearError: () => void;
}

/**
 * getPuter Function
 *
 * Purpose: Safely access window.puter API
 *
 * What it does:
 * - Checks if window exists (SSR safety)
 * - Checks if window.puter is defined
 * - Returns Puter API or null if not available
 *
 * Why safe access?:
 * - SSR: window undefined on server
 * - Timing: Puter.js might not load immediately
 * - Error prevention: Avoid "window is not defined" errors
 *
 * Returns: window.puter API object or null
 */
const getPuter = (): typeof window.puter | null =>
  typeof window !== "undefined" && window.puter ? window.puter : null;

/**
 * Zustand Store Creation
 *
 * Purpose: Create reactive state management store
 *
 * Arguments:
 * - set: Update store state
 * - get: Read current store state
 *
 * Returns: Store object with all methods and state
 *
 * Why Zustand?: Minimal boilerplate, easy to understand
 * Why (set, get) pattern?: Allows methods to read/update state
 *
 * The create() call returns usePuterStore hook
 * Usage: const { auth, fs, ai, kv } = usePuterStore();
 */
export const usePuterStore = create<PuterStore>((set, get) => {
  /**
   * setError Helper Function
   *
   * Purpose: Handle errors consistently across all methods
   *
   * What it does:
   * - Set error message
   * - Stop loading animation
   * - Clear authentication (on most errors)
   *
   * Why separate helper?:
   * - Avoid repeating error handling logic
   * - Ensure consistent error state
   * - Makes debugging easier
   *
   * Why clear auth on error?:
   * - If error happens, might be auth issue
   * - Better to force re-login than stuck state
   */
  const setError = (msg: string) => {
    set({
      error: msg,
      isLoading: false,
      auth: {
        user: null,
        isAuthenticated: false,
        signIn: get().auth.signIn,
        signOut: get().auth.signOut,
        refreshUser: get().auth.refreshUser,
        checkAuthStatus: get().auth.checkAuthStatus,
        getUser: get().auth.getUser,
      },
    });
  };

  /**
   * checkAuthStatus Function
   *
   * Purpose: Check if user is authenticated with Puter
   * Called: On app init, after sign-in, periodically
   *
   * What it does:
   * 1. Check if Puter.js loaded
   * 2. Call puter.auth.isSignedIn() to get auth status
   * 3. If signed in: Fetch user info
   * 4. Update store state with user data
   * 5. Handle errors gracefully
   *
   * Returns: Boolean - true if authenticated, false if not
   *
   * Why needed?: User might be authenticated in different tab
   * Why separate function?: Reusable from multiple places
   *
   * Flow:
   * - isLoading = true (start loading)
   * - isSignedIn() check from Puter
   * - If true: getUser() and update state
   * - If false: Clear user data, stay on login
   * - isLoading = false (stop loading)
   */
  const checkAuthStatus = async (): Promise<boolean> => {
    // Get Puter API (null if not loaded)
    const puter = getPuter();

    // If Puter not available, can't check auth
    if (!puter) {
      setError("Puter.js not available");
      return false;
    }

    // Mark as loading while checking
    set({ isLoading: true, error: null });

    try {
      // Ask Puter if user is signed in
      // This calls OAuth backend to verify session
      const isSignedIn = await puter.auth.isSignedIn();

      if (isSignedIn) {
        // User is authenticated - fetch their profile
        const user = await puter.auth.getUser();

        // Update store with authenticated user data
        set({
          auth: {
            user,
            isAuthenticated: true,
            signIn: get().auth.signIn,
            signOut: get().auth.signOut,
            refreshUser: get().auth.refreshUser,
            checkAuthStatus: get().auth.checkAuthStatus,
            getUser: () => user,
          },
          isLoading: false,
        });
        return true;
      } else {
        // User is not authenticated - clear user data
        set({
          auth: {
            user: null,
            isAuthenticated: false,
            signIn: get().auth.signIn,
            signOut: get().auth.signOut,
            refreshUser: get().auth.refreshUser,
            checkAuthStatus: get().auth.checkAuthStatus,
            getUser: () => null,
          },
          isLoading: false,
        });
        return false;
      }
    } catch (err) {
      // If any error, show message and return false
      const msg =
        err instanceof Error ? err.message : "Failed to check auth status";
      setError(msg);
      return false;
    }
  };

  /**
   * signIn Function
   *
   * Purpose: Initiate user login via OAuth
   * Called: When user clicks "Sign In" button
   *
   * What it does:
   * 1. Check if Puter available
   * 2. Set loading state
   * 3. Call puter.auth.signIn() (opens OAuth popup)
   * 4. User authorizes in popup
   * 5. After popup closes, check auth status again
   * 6. Update store with new user data
   *
   * Why popup?: Puter handles OAuth securely
   * Why check after?: Auth state changes after popup closes
   *
   * Error handling: Shows error message if signup fails
   * User experience: Loading spinner while popup open
   */
  const signIn = async (): Promise<void> => {
    const puter = getPuter();
    if (!puter) {
      setError("Puter.js not available");
      return;
    }

    set({ isLoading: true, error: null });

    try {
      // Open OAuth authorization popup
      // User signs in with their credentials
      // Returns after user completes or closes popup
      await puter.auth.signIn();

      // After popup: check auth status to get user data
      await checkAuthStatus();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Sign in failed";
      setError(msg);
    }
  };

  /**
   * signOut Function
   *
   * Purpose: Log out current user
   * Called: When user clicks "Sign Out" button
   *
   * What it does:
   * 1. Check if Puter available
   * 2. Set loading state
   * 3. Call puter.auth.signOut() (clear session)
   * 4. Clear user data from store
   * 5. Redirect to login happens automatically
   *
   * Why clear store?: Ensure no stale user data
   * Why redirect?: Routes check isAuthenticated and redirect
   *
   * Result: User logged out, redirected to /auth
   */
  const signOut = async (): Promise<void> => {
    const puter = getPuter();
    if (!puter) {
      setError("Puter.js not available");
      return;
    }

    set({ isLoading: true, error: null });

    try {
      // Call Puter to clear session
      // This invalidates OAuth token on backend
      await puter.auth.signOut();

      // Clear store: Remove user data
      set({
        auth: {
          user: null,
          isAuthenticated: false,
          signIn: get().auth.signIn,
          signOut: get().auth.signOut,
          refreshUser: get().auth.refreshUser,
          checkAuthStatus: get().auth.checkAuthStatus,
          getUser: () => null,
        },
        isLoading: false,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Sign out failed";
      setError(msg);
    }
  };

  const refreshUser = async (): Promise<void> => {
    const puter = getPuter();
    if (!puter) {
      setError("Puter.js not available");
      return;
    }

    set({ isLoading: true, error: null });

    try {
      const user = await puter.auth.getUser();
      set({
        auth: {
          user,
          isAuthenticated: true,
          signIn: get().auth.signIn,
          signOut: get().auth.signOut,
          refreshUser: get().auth.refreshUser,
          checkAuthStatus: get().auth.checkAuthStatus,
          getUser: () => user,
        },
        isLoading: false,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to refresh user";
      setError(msg);
    }
  };

  const init = (): void => {
    const puter = getPuter();
    if (puter) {
      set({ puterReady: true });
      checkAuthStatus();
      return;
    }

    const interval = setInterval(() => {
      if (getPuter()) {
        clearInterval(interval);
        set({ puterReady: true });
        checkAuthStatus();
      }
    }, 100);

    setTimeout(() => {
      clearInterval(interval);
      if (!getPuter()) {
        setError("Puter.js failed to load within 10 seconds");
      }
    }, 10000);
  };

  const write = async (path: string, data: string | File | Blob) => {
    const puter = getPuter();
    if (!puter) {
      setError("Puter.js not available");
      return;
    }
    return puter.fs.write(path, data);
  };

  const readDir = async (path: string) => {
    const puter = getPuter();
    if (!puter) {
      setError("Puter.js not available");
      return;
    }
    return puter.fs.readdir(path);
  };

  const readFile = async (path: string) => {
    const puter = getPuter();
    if (!puter) {
      setError("Puter.js not available");
      return;
    }
    return puter.fs.read(path);
  };

  const upload = async (files: File[] | Blob[]) => {
    const puter = getPuter();
    if (!puter) {
      setError("Puter.js not available");
      return;
    }
    return puter.fs.upload(files);
  };

  const deleteFile = async (path: string) => {
    const puter = getPuter();
    if (!puter) {
      setError("Puter.js not available");
      return;
    }
    return puter.fs.delete(path);
  };

  const chat = async (
    prompt: string | ChatMessage[],
    imageURL?: string | PuterChatOptions,
    testMode?: boolean,
    options?: PuterChatOptions,
  ) => {
    const puter = getPuter();
    if (!puter) {
      setError("Puter.js not available");
      return;
    }
    // return puter.ai.chat(prompt, imageURL, testMode, options);
    return puter.ai.chat(prompt, imageURL, testMode, options) as Promise<
      AIResponse | undefined
    >;
  };

  /**
   * feedback Function (Custom AI Wrapper)
   *
   * Purpose: Send resume PDF to Claude AI with job context
   * Called: In upload.tsx during analysis pipeline
   *
   * Parameters:
   * - path: Cloud storage path to resume PDF
   * - message: AI prompt with job title, description, instructions
   *
   * What it does:
   * 1. Sends PDF file to Claude Haiku 4.5 AI
   * 2. Includes user prompt (job context + instructions)
   * 3. AI analyzes resume in context of job
   * 4. Returns structured feedback as JSON
   *
   * How it works:
   * - Creates ChatMessage with file + text content
   * - Sets model to "claude-haiku-4-5" (fast, cost-effective)
   * - Puter handles API calls and authentication
   * - AI processes resume and returns feedback
   *
   * Why separate from chat()?:
   * - Specialized for resume analysis
   * - Always uses same AI model
   * - Always uses file + text format
   *
   * Returns: AIResponse object from Claude
   * - Contains message with feedback JSON
   * - Also returned in Message format ready for parsing
   *
   * Result: User gets AI-powered resume analysis
   */
  const feedback = async (path: string, message: string) => {
    const puter = getPuter();
    if (!puter) {
      setError("Puter.js not available");
      return;
    }

    // Call Claude AI with special message format
    return puter.ai.chat(
      [
        {
          // Message from user (us sending the request)
          role: "user",
          // Content can be mixed: file + text
          content: [
            {
              // First part: The resume PDF file
              type: "file",
              puter_path: path, // Path in cloud storage
            },
            {
              // Second part: Text prompt with instructions
              type: "text",
              text: message, // Job context + analysis instructions
            },
          ],
        },
      ],
      // Options: Specify which AI model to use
      { model: "claude-haiku-4-5" }, // Fast, cheap model
    ) as Promise<AIResponse | undefined>;
  };

  const img2txt = async (image: string | File | Blob, testMode?: boolean) => {
    const puter = getPuter();
    if (!puter) {
      setError("Puter.js not available");
      return;
    }
    return puter.ai.img2txt(image, testMode);
  };

  const getKV = async (key: string) => {
    const puter = getPuter();
    if (!puter) {
      setError("Puter.js not available");
      return;
    }
    return puter.kv.get(key);
  };

  const setKV = async (key: string, value: string) => {
    const puter = getPuter();
    if (!puter) {
      setError("Puter.js not available");
      return;
    }
    return puter.kv.set(key, value);
  };

  const deleteKV = async (key: string) => {
    const puter = getPuter();
    if (!puter) {
      setError("Puter.js not available");
      return;
    }
    return puter.kv.delete(key);
  };

  const listKV = async (pattern: string, returnValues?: boolean) => {
    const puter = getPuter();
    if (!puter) {
      setError("Puter.js not available");
      return;
    }
    if (returnValues === undefined) {
      returnValues = false;
    }
    return puter.kv.list(pattern, returnValues);
  };

  const flushKV = async () => {
    const puter = getPuter();
    if (!puter) {
      setError("Puter.js not available");
      return;
    }
    return puter.kv.flush();
  };

  /**
   * Store Return Object
   *
   * Purpose: Return initial state and all bound methods
   * Used by: Zustand to create usePuterStore hook
   *
   * Structure:
   * - Global state: isLoading, error, puterReady
   * - namespaced objects: auth, fs, ai, kv
   * - Each namespace contains methods bound to store
   *
   * Why initial state?: Zustand needs default values
   * Why bind methods?: Allows them to update store state
   *
   * Initial values:
   * - isLoading: false (not loading initially)
   * - error: null (no errors initially)
   * - puterReady: false (Puter.js not loaded yet)
   * - auth.isAuthenticated: false (user not logged in yet)
   *
   * Methods: All wrapped functions above, accessible via hook
   * Example: const { auth, fs, ai, kv } = usePuterStore();
   */
  return {
    // ===== GLOBAL STATE =====
    isLoading: true,
    error: null,
    puterReady: false,

    // ===== AUTH NAMESPACE =====
    auth: {
      user: null,
      isAuthenticated: false,
      signIn,
      signOut,
      refreshUser,
      checkAuthStatus,
      getUser: () => get().auth.user,
    },

    // ===== FILE SYSTEM NAMESPACE =====
    fs: {
      write: (path: string, data: string | File | Blob) => write(path, data),
      read: (path: string) => readFile(path),
      readDir: (path: string) => readDir(path),
      upload: (files: File[] | Blob[]) => upload(files),
      delete: (path: string) => deleteFile(path),
    },

    // ===== AI NAMESPACE =====
    ai: {
      chat: (
        prompt: string | ChatMessage[],
        imageURL?: string | PuterChatOptions,
        testMode?: boolean,
        options?: PuterChatOptions,
      ) => chat(prompt, imageURL, testMode, options),
      feedback: (path: string, message: string) => feedback(path, message),
      img2txt: (image: string | File | Blob, testMode?: boolean) =>
        img2txt(image, testMode),
    },

    // ===== KEY-VALUE STORE NAMESPACE =====
    kv: {
      get: (key: string) => getKV(key),
      set: (key: string, value: string) => setKV(key, value),
      delete: (key: string) => deleteKV(key),
      list: (pattern: string, returnValues?: boolean) =>
        listKV(pattern, returnValues),
      flush: () => flushKV(),
    },

    // ===== CONTROL METHODS =====
    init,
    clearError: () => set({ error: null }),
  };
});
