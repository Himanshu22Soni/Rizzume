/**
 * Root Layout Component
 *
 * Purpose: Application entry point and HTML structure
 * Location: React Router root layout (renders all pages)
 *
 * What it does:
 * - Defines HTML structure and meta tags
 * - Loads Google Fonts for typography
 * - Initializes Puter.js script
 * - Renders all nested routes/pages
 * - Handles global error boundaries
 *
 * Structure:
 * 1. links() export: Load external resources (fonts)
 * 2. Layout component: HTML template
 * 3. App component: Routes renderer
 * 4. ErrorBoundary component: Global error handling
 *
 * Why separate exports?:
 * - React Router uses specific export names
 * - links() function loads resources before render
 * - Layout wraps all pages consistently
 * - ErrorBoundary catches unexpected errors
 *
 * Puter.js script: Loaded in <body> before app
 * Why?:
 * - Script runs before React renders
 * - window.puter available when app initializes
 * - usePuterStore().init() waits for it
 */

// Import React Router components and types
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";

// Import route types for TypeScript
import type { Route } from "./+types/root";

// Import global styles
import "./app.css";

// Import Puter store for initialization
import { usePuterStore } from "./lib/puter";
import { useEffect } from "react";

/**
 * links Function
 *
 * Purpose: Load external resources (fonts, stylesheets)
 * Called: By React Router before page renders
 *
 * What it does:
 * - Preconnect to Google Fonts CDN
 * - Load Inter font family from Google Fonts
 * - Specifies font weights and styles (100-900, italic/normal)
 *
 * Returns: Array of Link objects for <head>
 *
 * Why preconnect?:
 * - Reduces latency for font loading
 * - Browser opens connection early
 * - Fonts load faster when needed
 *
 * Why Inter font?:
 * - Modern, clean, professional look
 * - Wide weight range for design flexibility
 * - Good for readability (important for resume app)
 * - Excellent on web and desktop
 *
 * Why function export?:
 * - React Router calls this to get link tags
 * - Allows dynamic link generation if needed
 */
export const links: Route.LinksFunction = () => [
  // Preconnect to Google Fonts CDN
  // Reduces round-trip time for font requests
  { rel: "preconnect", href: "https://fonts.googleapis.com" },

  // Preconnect to Google Fonts static resources
  // Specifies crossOrigin for security
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },

  // Load Inter font from Google Fonts
  // Syntax: opsz (optical sizing), wght (weight), ital (italic)
  // Weights 100-900, both normal and italic styles
  // display=swap: Show content with system font, swap when ready
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
  },
];

/**
 * Layout Component
 *
 * Purpose: HTML template for all pages
 * Props: children - route content to render
 *
 * What it does:
 * - Creates HTML document structure
 * - Loads Puter.js script globally
 * - Renders page content into <body>
 * - Initializes Puter on mount
 *
 * Structure:
 * - HTML with lang="en"
 * - Head with meta, links, title
 * - Body with Puter script, content, React scripts
 *
 * Why Layout separate from App?:
 * - Layout renders once per app
 * - App rerenders when route changes
 * - Puter.js only needs to load once
 *
 * Initialization flow:
 * 1. Layout mounts
 * 2. useEffect calls init()
 * 3. init() waits for window.puter
 * 4. Checks authentication status
 * 5. Routes render with auth state ready
 */
export function Layout({ children }: { children: React.ReactNode }) {
  // Get initialization function from Puter store
  // init() waits for Puter.js to load, then checks auth
  const { init } = usePuterStore();

  /**
   * Initialization Effect
   *
   * What it does:
   * - Runs once when Layout mounts
   * - Calls init() to set up Puter
   * - Waits for Puter.js script to load
   * - Checks initial authentication state
   *
   * Why useEffect?:
   * - Need to wait for component to mount
   * - Puter.js script needs time to load
   * - Auth check must happen after app initializes
   *
   * Dependencies: [init]
   * - Includes init function (never changes)
   * - Ensures effect runs on mount only
   */
  useEffect(() => {
    // Initialize Puter.js and check auth status
    // This function handles waiting for Puter.js to load
    init();
  }, [init]);

  return (
    // HTML root element
    // lang="en": Indicates English language for accessibility
    <html lang="en">
      {/* Document head: Meta, styles, title */}
      <head>
        {/* Character encoding: UTF-8 for all text */}
        <meta charSet="utf-8" />

        {/* Viewport: Responsive design on mobile */}
        {/* width=device-width: Match device width */}
        {/* initial-scale=1: No zoom on page load */}
        <meta name="viewport" content="width=device-width, initial-scale=1" />

        {/* React Router Meta tags */}
        {/* Renders page-specific titles and descriptions */}
        <Meta />

        {/* React Router Links tags */}
        {/* Renders font links from links() export */}
        <Links />
      </head>

      {/* Document body: Content and scripts */}
      <body>
        {/* Puter.js Library Script */}
        {/* Injected globally, makes window.puter available */}
        {/* v2: Version 2 of Puter.js API */}
        {/* Must load before app uses window.puter */}
        {/* Init function will wait for this to load */}
        <script src="https://js.puter.com/v2/"></script>

        {/* Page content from route */}
        {/* children: Rendered route component */}
        {/* Changes when user navigates to different page */}
        {children}

        {/* Scroll Restoration */}
        {/* Preserves scroll position when navigating back */}
        <ScrollRestoration />

        {/* React Router Scripts */}
        {/* Loads necessary React Router and app scripts */}
        {/* Enables client-side navigation */}
        <Scripts />
      </body>
    </html>
  );
}

/**
 * App Component
 *
 * Purpose: Render current route
 * Called: By Layout for each page navigation
 *
 * What it does:
 * - Renders Outlet (the current route component)
 * - Allows nested routes to display
 * - Handles route transitions
 *
 * Why separate from Layout?:
 * - Layout only renders once
 * - App rerenders on route change
 * - Puter.js doesn't need to reload
 * - Better performance for navigation
 */
export default function App() {
  return (
    // Outlet: React Router's route renderer
    // Displays current page component
    // Changes when user navigates to different route
    <Outlet />
  );
}

/**
 * Error Boundary Component
 *
 * Purpose: Catch and display unexpected errors
 * Called: When any error occurs in app
 *
 * What it does:
 * - Catches errors from routes and components
 * - Shows user-friendly error message
 * - Displays technical details in development
 * - Handles 404 and other HTTP errors
 *
 * Error types:
 * 1. Route errors: 404, network failures, etc
 * 2. Component errors: Uncaught exceptions
 * 3. Development errors: Show full stack trace
 *
 * Why ErrorBoundary?:
 * - Prevents blank page on error
 * - Provides feedback to user
 * - Shows stack trace for debugging
 * - Graceful error handling
 */
export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  // Default error messages
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  /**
   * Error type detection
   *
   * Route errors: HTTP status (404, 500, etc)
   * Component errors: JavaScript Error objects
   * Development: Show full stack trace
   */
  if (isRouteErrorResponse(error)) {
    // Route error: HTTP response error
    // 404: Page not found
    // Others: Show status text
    message = error.status === 404 ? "404" : "Error";
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    // Development: Show error message and stack trace
    // Helps developers debug issues
    // Only in development mode (import.meta.env.DEV)
    details = error.message;
    stack = error.stack;
  }

  return (
    // Error display page
    // pt-16 p-4: Top padding and spacing
    // container mx-auto: Centered, responsive width
    <main className="pt-16 p-4 container mx-auto">
      {/* Error title */}
      <h1>{message}</h1>

      {/* Error details */}
      <p>{details}</p>

      {/* Stack trace (development only) */}
      {/* Shown in DEV mode for debugging */}
      {/* Helps developers understand what went wrong */}
      {stack && (
        <pre className="w-full p-4 overflow-x-auto">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
