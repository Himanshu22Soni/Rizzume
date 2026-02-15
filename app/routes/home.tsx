/**
 * Home Route Component
 *
 * Purpose: Landing page showing all user's saved resumes
 * URL: /
 *
 * What it does:
 * - Displays Navbar at the top
 * - Shows welcome message with call-to-action
 * - Renders grid of all resume cards
 * - Protects route (redirects to /auth if not authenticated)
 *
 * Features:
 * - Authentication check with redirect
 * - Dynamic resume grid that appears only if resumes exist
 * - Background image for visual appeal
 * - Meta tags for SEO
 *
 * Flow:
 * 1. Check if user is authenticated
 * 2. If not authenticated, redirect to /auth with return URL
 * 3. If authenticated, fetch and display all resumes
 * 4. User can click on resume card to view details
 *
 * Why separate route?: Home is entry point, needs auth protection and different layout
 * Why redirect to auth?: Ensures only authenticated users can view resumes
 */

// Import React hooks
import { useNavigate } from "react-router";
import { useEffect } from "react";

// Import components
import Navbar from "~/components/Navbar";
import ResumeCard from "~/components/ResumeCard";

// Import types from React Router
import type { Route } from "./+types/home";

// Import resume data - in production this would come from backend/database
import { resumes } from "../../constants";

// Import Zustand store for authentication state
import { usePuterStore } from "~/lib/puter";

/**
 * Meta function for route
 *
 * Purpose: Set page title and description for SEO and browser tab
 * Used by: React Router to set <head> meta tags
 *
 * What it does:
 * - Sets page title shown in browser tab: "Rizzumé.ai"
 * - Sets meta description for search engines and social sharing
 *
 * Why needed?:
 * - SEO: Description shows in Google search results
 * - Sharing: Meta tags used when sharing on social media
 * - Browser: Title shows in browser tab
 */
export function meta({}: Route.MetaArgs) {
  return [
    // Browser tab title
    { title: "Rizzumé.ai" },
    // Search engine and social media description
    { name: "description", content: "Smart resume builder powered by AI" },
  ];
}

/**
 * Home Component
 *
 * Props: None (route component)
 *
 * What it does:
 * - Renders home page with resumes grid
 * - Protects page by checking authentication
 * - Shows Navbar with upload button
 * - Displays resume cards in responsive grid
 *
 * How it works:
 * 1. Get auth state and navigate function from hooks
 * 2. useEffect: Check authentication on mount
 * 3. If not authenticated: Redirect to /auth?next=/ (returns after login)
 * 4. If authenticated: Show Navbar + welcome + resume grid
 *
 * Why useEffect?: Authentication check needs to run after component mounts
 * Why next param?: Allows auth page to redirect back after login
 * Why check every time auth changes?: Handles logout in other tabs
 */
export default function Home() {
  // Get authentication state from Puter store
  // auth.isAuthenticated: Boolean indicating if user is logged in
  const { auth } = usePuterStore();

  // Get navigate function for programmatic routing
  // Used to redirect to auth page if not authenticated
  const navigate = useNavigate();

  /**
   * Authentication Protection Effect
   *
   * What it does:
   * - Checks if user is authenticated
   * - If not, redirects to /auth page
   * - ?next=/ parameter tells auth page to return to home after login
   *
   * Why useEffect?: Need to run after component mounts and auth state loads
   * Why dependency array [auth.isAuthenticated]?:
   * - Run this effect whenever auth status changes
   * - Ensures protection even if user logs out
   *
   * Flow:
   * 1. Component mounts
   * 2. auth.isAuthenticated checks user login status
   * 3. If false: navigate to /auth (browser redirects)
   * 4. If true: Show home page normally
   */
  useEffect(() => {
    if (!auth.isAuthenticated) {
      // Redirect to auth page
      // ?next=/ tells auth page to return here after successful login
      navigate("/auth?next=/");
    }
  }, [auth.isAuthenticated]);

  return (
    // Main page container
    // bg-[url(...)]: Background image using Tailwind arbitrary values
    // bg-cover: Image covers full viewport
    // Why SVG background?: Lightweight, scalable, looks professional
    <main className="bg-[url('/images/bg-main.svg')] bg-cover">
      {/* Navigation bar with upload button */}
      {/* showUploadButton={true}: Tells navbar to show upload button on home */}
      <Navbar showUploadButton={true} />

      {/* Main content section */}
      {/* main-section: Custom CSS class for max-width and padding */}
      <section className="main-section">
        {/* Page heading section */}
        {/* page-heading: Custom CSS class for heading styling */}
        {/* Uses custom gradient colors for visual appeal */}
        <div className="page-heading">
          {/* Main title */}
          {/* Uses text-gradient utility for gradient text effect */}
          <h1>Welcome to Rizzumé.ai</h1>

          {/* Subtitle/tagline */}
          {/* Describes the app's value proposition */}
          <h2>Add Some Rizz to Your Résumé with AI-Powered Insights</h2>
        </div>

        {/* Resumes grid: Only show if user has saved resumes */}
        {/* Why conditional?: Don't show empty grid if no resumes yet */}
        {/* resumes.length > 0: Only render section if there are resumes */}
        {resumes.length > 0 && (
          <div className="resumes-section">
            {/* Map through all resumes to create cards */}
            {/* resumes-section: Custom CSS for grid layout (3 columns on desktop) */}
            {resumes.map((resume) => (
              // Resume card component: Clickable card linking to resume detail page
              // key: React key for efficient list rendering
              // resume: Pass resume object to card for display
              // onClick → navigate: Card is a Link, clicking goes to /resume/{id}
              <ResumeCard key={resume.id} resume={resume} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
