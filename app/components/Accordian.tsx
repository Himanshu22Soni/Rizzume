/**
 * Accordion Component Suite
 *
 * Purpose: Create expandable/collapsible content sections with state management
 * Location: Used in Details.tsx to show category-specific feedback tips
 *
 * What it does:
 * - Manages multiple accordion items with expand/collapse functionality
 * - Supports single or multiple items open at once
 * - Provides smooth animations when opening/closing
 * - Rotates chevron icon when expanded
 *
 * Why complex?: Context API needed to sync state across nested components
 * Architecture: Main Accordion (provider) + Item/Header/Content (consumers)
 *
 * Features:
 * - Single or multiple items open (configurable)
 * - Smooth height and opacity transitions
 * - Icon rotation animation
 * - Full keyboard/accessibility support
 *
 * Pattern: Compound component pattern for clean API
 * Example usage:
 * ```
 * <Accordion allowMultiple={true}>
 *   <AccordionItem id="item1">
 *     <AccordionHeader itemId="item1">Title</AccordionHeader>
 *     <AccordionContent itemId="item1">Content</AccordionContent>
 *   </AccordionItem>
 * </Accordion>
 * ```
 */

// Import React hooks and utilities
import type { ReactNode } from "react";
import React, { createContext, useContext, useState } from "react";
// Import utility for conditional class merging
import { cn } from "~/lib/utils";

/**
 * AccordionContextType Interface
 * Defines shape of context value shared between accordion components
 *
 * activeItems: Array of currently open item IDs
 * toggleItem: Function to toggle specific item open/closed
 * isItemActive: Function to check if item is open
 */
interface AccordionContextType {
  activeItems: string[];
  toggleItem: (id: string) => void;
  isItemActive: (id: string) => boolean;
}

/**
 * React Context for Accordion state management
 *
 * Why Context?: Allows nested components to access state without prop drilling
 * undefined default: Context must be provided by Accordion component
 *
 * Usage: AccordionHeader and AccordionContent use useAccordion() hook to access
 */
const AccordionContext = createContext<AccordionContextType | undefined>(
  undefined,
);

/**
 * Custom hook: useAccordion
 *
 * Purpose: Access accordion context in nested components
 * Returns: AccordionContextType (activeItems, toggleItem, isItemActive)
 *
 * What it does:
 * - Gets context using useContext()
 * - Throws error if context not available (not wrapped in Accordion)
 *
 * Why custom hook?: Cleaner than useContext() + error handling in every component
 * Error checking: Ensures components used inside Accordion, not standalone
 */
const useAccordion = () => {
  const context = useContext(AccordionContext);
  // Throw error if used outside of Accordion provider
  // Why strict?: Prevents confusing bugs from improper component usage
  if (!context) {
    throw new Error("Accordion components must be used within an Accordion");
  }
  return context;
};

/**
 * Accordion Props Interface
 *
 * children: ReactNode - accordion items inside
 * defaultOpen?: string - ID of item to open by default
 * allowMultiple?: boolean - allow multiple items open simultaneously
 * className?: string - additional CSS classes for styling
 */
interface AccordionProps {
  children: ReactNode;
  defaultOpen?: string;
  allowMultiple?: boolean;
  className?: string;
}

/**
 * Main Accordion Component
 *
 * Purpose: Root component providing state and context to accordion items
 *
 * What it does:
 * - Manages activeItems state
 * - Provides toggleItem and isItemActive methods to descendants
 * - Renders children wrapped in context provider
 *
 * How it works:
 * 1. Initialize activeItems state with defaultOpen if provided
 * 2. Define toggleItem function handling both single/multiple modes
 * 3. Provide context value to all nested components
 * 4. Render styled container with children
 *
 * Why provider pattern?: Allows any nested component to access state
 * Why space-y-2?: Adds consistent vertical spacing between items
 */
export const Accordion: React.FC<AccordionProps> = ({
  children,
  defaultOpen,
  allowMultiple = false,
  className = "",
}) => {
  // State: Array of currently open item IDs
  // Why array?: Can store multiple IDs when allowMultiple=true
  // Initial value: defaultOpen ID if provided, else empty array
  const [activeItems, setActiveItems] = useState<string[]>(
    defaultOpen ? [defaultOpen] : [],
  );

  /**
   * Toggle function: Open/close specific item
   *
   * Behavior:
   * - If allowMultiple: Add to array if closed, remove if open
   * - If single mode: Clear all and open clicked, or close if already open
   *
   * Why complex logic?: Supports both behaviors with single function
   */
  const toggleItem = (id: string) => {
    setActiveItems((prev) => {
      // Multiple items mode: add/remove from array
      if (allowMultiple) {
        // If already active, remove it. Otherwise, add it
        return prev.includes(id)
          ? prev.filter((item) => item !== id)
          : [...prev, id];
      } else {
        // Single item mode: only one item open at a time
        // If already active, close it. Otherwise, close all and open this one
        return prev.includes(id) ? [] : [id];
      }
    });
  };

  /**
   * Helper: Check if item is currently active (open)
   * Simple lookup in activeItems array
   */
  const isItemActive = (id: string) => activeItems.includes(id);

  return (
    // Provide context to all nested components
    <AccordionContext.Provider
      value={{ activeItems, toggleItem, isItemActive }}
    >
      {/* Container with spacing between accordion items */}
      {/* space-y-2: Tailwind class adding 8px gap between children */}
      <div className={`space-y-2 ${className}`}>{children}</div>
    </AccordionContext.Provider>
  );
};

/**
 * AccordionItem Props Interface
 *
 * id: string - unique identifier for this item
 * children: ReactNode - Header and Content components
 * className?: string - optional additional CSS classes
 */
interface AccordionItemProps {
  id: string;
  children: ReactNode;
  className?: string;
}

/**
 * AccordionItem Component
 *
 * Purpose: Wrapper container for header and content of single accordion item
 *
 * What it does:
 * - Renders div container with overflow hidden and bottom border
 * - Renders Header and Content as children
 * - Provides item ID to Header/Content via context
 *
 * Why separate component?: Keeps related header/content grouped
 * overflow-hidden: Prevents content from expanding beyond container during animation
 * border-b: Bottom border separates items visually
 */
export const AccordionItem: React.FC<AccordionItemProps> = ({
  id,
  children,
  className = "",
}) => {
  return (
    // Item container with border separator
    // overflow-hidden: Clip content during height transitions (prevents content showing outside bounds)
    // border-b border-gray-200: Light gray line at bottom
    <div className={`overflow-hidden border-b border-gray-200 ${className}`}>
      {/* Pass ID down to Header/Content via context */}
      {children}
    </div>
  );
};

/**
 * AccordionHeader Props Interface
 *
 * itemId: string - ID of parent AccordionItem
 * children: ReactNode - Header title/text
 * className?: string - optional additional CSS
 * icon?: ReactNode - custom icon (optional)
 * iconPosition?: "left" | "right" - where to place icon
 */
interface AccordionHeaderProps {
  itemId: string;
  children: ReactNode;
  className?: string;
  icon?: ReactNode;
  iconPosition?: "left" | "right";
}

/**
 * AccordionHeader Component
 *
 * Purpose: Clickable header that toggles accordion item open/closed
 *
 * What it does:
 * - Renders button with title and icon
 * - Icon rotates when item is open
 * - Toggles item on click
 * - Shows active state visually
 *
 * How it works:
 * 1. Get activeItems and toggleItem from context
 * 2. Check if current item is active
 * 3. Render button with icon that rotates if active
 * 4. Handle click to toggle this item
 *
 * Why button?: Semantic HTML for keyboard accessibility
 * Why icon rotation?: Visual feedback that item is expanded
 */
export const AccordionHeader: React.FC<AccordionHeaderProps> = ({
  itemId,
  children,
  className = "",
  icon,
  iconPosition = "right",
}) => {
  // Get accordion functions from context
  const { toggleItem, isItemActive } = useAccordion();
  // Check if this item is currently open
  const isActive = isItemActive(itemId);

  /**
   * Default chevron-down icon (SVG)
   *
   * What it does:
   * - Shows chevron pointing down
   * - Rotates 180 degrees when item is active
   *
   * How rotation works:
   * - cn() utility merges base classes with conditional rotate-180
   * - transition-transform duration-200: Smooth 200ms rotation animation
   * - rotate-180: Tailwind class for 180-degree rotation
   *
   * Why SVG?: Scalable vector, color controllable, small file size
   */
  const defaultIcon = (
    <svg
      // Conditional classes: rotates chevron when item open
      // cn() merges: base classes + {rotate-180: isActive}
      className={cn("w-5 h-5 transition-transform duration-200", {
        "rotate-180": isActive,
      })}
      fill="none"
      stroke="#98A2B3"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* SVG path: chevron pointing downward */}
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M19 9l-7 7-7-7"
      />
    </svg>
  );

  /**
   * Click handler: Toggle this item open/closed
   */
  const handleClick = () => {
    toggleItem(itemId);
  };

  return (
    // Button header: Flex layout with space between title and icon
    // w-full: Takes full width
    // px-4 py-3: Padding for click area
    // text-left: Aligns text to left (for RTL support if needed)
    // cursor-pointer: Shows clickable state
    // focus:outline-none: Remove browser outline, will add custom focus state if needed
    // transition-colors duration-200: Smooth color changes on hover/focus
    <button
      onClick={handleClick}
      className={`
        w-full px-4 py-3 text-left
        focus:outline-none
        transition-colors duration-200 flex items-center justify-between cursor-pointer
        ${className}
      `}
    >
      {/* Left section: Optional left icon + children text */}
      <div className="flex items-center space-x-3">
        {/* Show left icon if iconPosition="left" */}
        {iconPosition === "left" && (icon || defaultIcon)}
        {/* Header title/children */}
        <div className="flex-1">{children}</div>
      </div>
      {/* Right icon: Always use default chevron if no custom icon for right position */}
      {iconPosition === "right" && (icon || defaultIcon)}
    </button>
  );
};

/**
 * AccordionContent Props Interface
 *
 * itemId: string - ID of parent AccordionItem
 * children: ReactNode - Content to show when expanded
 * className?: string - optional additional CSS
 */
interface AccordionContentProps {
  itemId: string;
  children: ReactNode;
  className?: string;
}

/**
 * AccordionContent Component
 *
 * Purpose: Expandable content that shows/hides based on item active state
 *
 * What it does:
 * - Renders content hidden when item closed
 * - Shows content with smooth fade/height animation when open
 * - Uses max-h and opacity for smooth animation
 *
 * How it works:
 * 1. Get isItemActive function from context
 * 2. Check if this item is open
 * 3. Apply conditional classes:
 *    - If open: max-h-fit (full height) + opacity-100 (visible)
 *    - If closed: max-h-0 (no height) + opacity-0 (hidden)
 * 4. Render content with padding
 *
 * Why max-h animation?: Smooth height transition from 0 to content height
 * Why opacity?: Double animation (height + fade) looks smoother
 * transition-all duration-300: 300ms smooth animation for both height and opacity
 * ease-in-out: Easing function for natural motion (slow start/end)
 *
 * Animation breakdown:
 * - Closed: max-h-0 (no visible height), opacity-0 (invisible)
 * - Opening: Transitions over 300ms to max-h-fit + opacity-100
 * - Open: max-h-fit (full content height), opacity-100 (visible)
 * - Closing: Transitions back to max-h-0 + opacity-0
 */
export const AccordionContent: React.FC<AccordionContentProps> = ({
  itemId,
  children,
  className = "",
}) => {
  // Get function to check if this item is open
  const { isItemActive } = useAccordion();
  // Check if this specific item is active
  const isActive = isItemActive(itemId);

  return (
    // Container with conditional visibility classes
    // overflow-hidden: Clips content during height animation
    // transition-all duration-300 ease-in-out: Smooth animation for height + opacity
    // max-h-fit/max-h-0: When open, content takes full height; when closed, height is 0
    // opacity-100/opacity-0: When open, fully visible; when closed, invisible
    <div
      className={`
        overflow-hidden transition-all duration-300 ease-in-out
        ${isActive ? "max-h-fit opacity-100" : "max-h-0 opacity-0"}
        ${className}
      `}
    >
      {/* Content wrapper with padding */}
      {/* px-4 py-3: Horizontal/vertical padding for spacing */}
      <div className="px-4 py-3 ">{children}</div>
    </div>
  );
};
