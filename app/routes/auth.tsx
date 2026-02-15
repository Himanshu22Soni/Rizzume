/**
 * Auth Route Component
 *
 * Purpose: Authentication page for user sign-in/sign-out
 * URL: /auth
 *
 * What it does:
 * - Displays Puter.js sign-in button
 * - Shows loading state during authentication
 * - Redirects to home (or previous page) after successful login
 * - Allows users to sign out
 *
 * Features:
 * - Serverless authentication via Puter.js
 * - Loading state with animated button
 * - Auto-redirect after login
 * - Optional ?next= parameter for redirect destination
 *
 * Authentication Flow:
 * 1. User clicks "Sign In" button
 * 2. Puter.js opens OAuth dialog (handled by backend)
 * 3. User authorizes in popup window
 * 4. Auth state updates in Zustand store
 * 5. useEffect detects auth change and redirects
 *
 * Why Puter.js?: Provides serverless auth without backend
 * Why redirect?: Better UX to return user to where they were going
 */

// Import React hooks
import { useEffect } from "react";
// Import routing utilities
import { useLocation, useNavigate } from "react-router";

// Import Zustand store with Puter.js integration
import { usePuterStore } from "~/lib/puter";

/**
 * Meta function for SEO
 *
 * Purpose: Set page title and description for browser and search engines
 * Returns: Array of meta tag objects
 */
export const meta = () => {
  return [
    // Browser tab title
    { title: "Auth | Rizzumé.ai" },
    // Description for search engines
    { name: "description", content: "Authentication page for Rizzumé.ai" },
  ];
};

/**
 * Auth Component
 *
 * Purpose: Render authentication UI and handle sign-in logic
 *
 * What it does:
 * - Shows sign-in button (or sign-out if already authenticated)
 * - Displays loading state during authentication
 * - Redirects to home or specified URL after login
 *
 * How it works:
 * 1. Get auth state and loading flag from Puter store
 * 2. Extract "next" parameter from URL (?next=/some/path)
 * 3. useEffect: When auth status changes to authenticated, redirect
 * 4. Render button that calls auth.signIn() or auth.signOut()
 * 5. Show loading spinner during authentication process
 *
 * Why useEffect?: Need to wait for auth state to update before redirecting
 * Why location.search parsing?: Extract redirect destination from URL
 * Why loading state?: Gives user feedback that authentication is in progress
 */
const auth = () => {
  // Get authentication state from Puter store
  // isLoading: Boolean indicating authentication in progress
  // auth.isAuthenticated: Boolean indicating user is logged in
  // auth.signIn: Function to trigger Puter sign-in dialog
  // auth.signOut: Function to log out user
  const { isLoading, auth } = usePuterStore();

  // Get current URL location
  // Used to extract ?next= parameter for redirect destination
  const location = useLocation();

  // Extract "next" URL parameter
  // location.search = "?next=/upload" → split on "=" → get second part → "/upload"
  // Defaults to "/" if no next parameter provided
  // Why parsing from search?: Allows home page to send users back after login
  // Example: home page redirects to "/auth?next=/upload" on not authenticated
  const next = location.search.split("=")[1] || "/";

  // Get navigate function for programmatic routing
  // Used to redirect after successful authentication
  const navigate = useNavigate();

  /**
   * Auto-redirect Effect
   *
   * What it does:
   * - Monitors authentication state
   * - When user successfully authenticates, redirects to "next" URL
   * - Allows seamless return to intended page after login
   *
   * How it works:
   * 1. useEffect checks auth.isAuthenticated
   * 2. If true: navigate to "next" URL (usually home or upload page)
   * 3. If false: User stays on auth page to see sign-in button
   *
   * Why this pattern?: User clicks sign-in → popup opens → user logs in →
   * auth state updates → effect fires → user redirected to next page
   *
   * Dependencies: [auth.isAuthenticated, next]
   * - auth.isAuthenticated: Triggers redirect when changes to true
   * - next: Include so effect updates if URL changes
   */
  useEffect(() => {
    if (auth.isAuthenticated) {
      // User is authenticated, redirect to next page
      // Usually "/" (home) or wherever they came from
      navigate(next);
    }
  }, [auth.isAuthenticated, next]);

  return (
    // Main page container
    // bg-[url(...)]: Background image
    // bg-cover: Image covers full screen
    // min-h-screen: At least full viewport height
    // flex items-center justify-center: Center card in viewport
    <main className="bg-[url('/images/bg-main.svg')] bg-cover min-h-screen flex items-center justify-center">
      {/* Gradient border decorative container */}
      {/* gradient-border: Custom CSS class for gradient border effect */}
      {/* shadow-lg: Large drop shadow for depth */}
      <div className="gradient-border shadow-lg">
        {/* Auth card container */}
        {/* bg-white: White background for card */}
        {/* rounded-2xl: Large border radius */}
        {/* p-10: Padding around content */}
        {/* w-96: Fixed width (384px) */}
        {/* flex flex-col items-center gap-6: Vertical layout, centered, spaced */}
        <section className="bg-white rounded-2xl p-10 w-96 flex flex-col items-center gap-6">
          {/* Card header section */}
          {/* flex flex-col items-center gap-2 text-center: Centered vertical layout */}
          <div className="flex flex-col items-center gap-2 text-center">
            {/* Main title */}
            <h1>Welcome</h1>

            {/* Subtitle with call-to-action */}
            <h2>Please sign in to continue your journey</h2>
          </div>

          {/* Button section */}
          {/* Conditional rendering based on authentication state */}
          <div>
            {/* STATE 1: Loading - Show disabled button with spinner */}
            {/* Used while Puter.js is processing authentication */}
            {/* animate-pulse: Tailwind animation for loading effect */}
            {/* disabled: Button can't be clicked while loading */}
            {isLoading ? (
              <button className="primary-button animate-pulse" disabled>
                <p>Signing you in...</p>
              </button>
            ) : (
              // Not loading - Show sign in or sign out button
              <>
                {/* STATE 2: Already Authenticated - Show Sign Out button */}
                {/* If user already logged in, show option to sign out */}
                {/* onClick={auth.signOut}: Calls Puter sign-out, clears auth state */}
                {auth.isAuthenticated ? (
                  <button className="auth-button" onClick={auth.signOut}>
                    Sign Out
                  </button>
                ) : (
                  // STATE 3: Not Authenticated - Show Sign In button
                  // Default state: User not logged in, show sign-in option
                  // onClick={auth.signIn}: Opens Puter.js OAuth dialog
                  // User clicks → popup opens → Puter handles OAuth → redirects back
                  <button className="auth-button" onClick={auth.signIn}>
                    Sign In
                  </button>
                )}
              </>
            )}
          </div>
        </section>
      </div>
    </main>
  );
};

// Export component as default route
export default auth;
