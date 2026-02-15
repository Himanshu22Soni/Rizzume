/**
 * Navbar Component
 *
 * Purpose: Display navigation bar with logo and upload button
 * Location: Appears at top of every page
 *
 * Props:
 * - variant?: 'solid' (white background) | 'transparent' (no background)
 *   Default: 'solid' - Used on homepage with solid white background
 *   'transparent' - Used on other pages like upload to let background show through
 * - showUploadButton?: boolean
 *   Default: true - Shows "Upload Resume" button
 *   false - Hides button (used on upload/auth pages to avoid confusion)
 *
 * Styling:
 * - .navbar: Custom class with flexbox, centered, padded, rounded
 * - text-gradient: Brand gradient colors (purple → black → blue)
 * - primary-button: Gradient button with hover effects
 *
 * Why two props?: Reusable component that adapts to different pages
 * How routing works?: Uses React Router Link for client-side navigation
 */

import { Link } from "react-router";

/**
 * Navbar Component Definition
 * Props allow customization of appearance and button visibility
 */
interface NavbarProps {
  // Controls navbar background style
  variant?: "solid" | "transparent";
  // Controls whether upload button is visible
  showUploadButton?: boolean;
}

/**
 * Navbar functional component
 * Returns navigation bar with logo and optional upload button
 */
const Navbar = ({
  variant = "solid",
  showUploadButton = true,
}: NavbarProps) => {
  // Determine CSS class based on variant prop
  // - "solid" uses navbar class (white background)
  // - "transparent" uses navbar-transparent class (no background)
  const navbarClass =
    variant === "transparent" ? "navbar-transparent" : "navbar";

  return (
    // Navigation semantic HTML element with custom styling
    <nav className={navbarClass}>
      {/* Logo: Links to home page on click */}
      <Link to="/">
        {/* Brand name with gradient text effect */}
        <p className="text-2xl font-bold text-gradient">Rizzumé.ai</p>
      </Link>

      {/* Conditional rendering: Only show upload button if showUploadButton is true */}
      {/* Why: Avoid duplicate buttons on upload page, keep auth page clean */}
      {showUploadButton && (
        // Upload button: Links to upload page, uses primary gradient button style
        <Link to="/upload" className="primary-button w-fit">
          Upload Resume
        </Link>
      )}
    </nav>
  );
};

// Export component for use in other files
export default Navbar;
