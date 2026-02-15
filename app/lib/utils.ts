// Import clsx library for conditional class name construction
import { type ClassValue, clsx } from "clsx";
// Import twMerge to intelligently merge Tailwind CSS classes without conflicts
import { twMerge } from "tailwind-merge";

/**
 * cn (className) utility function
 * Combines multiple class names and intelligently merges Tailwind classes
 * Why: Prevents Tailwind class conflicts (e.g., "px-4 px-2" becomes just "px-2")
 * How: Uses clsx to handle conditional classes, then twMerge to resolve conflicts
 * @param inputs - Array of class values (strings, objects, arrays, etc.)
 * @returns Merged and conflict-free class string
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format file size in bytes to human-readable format
 * Why: Display file sizes in a user-friendly way (e.g., "2.5 MB" instead of "2621440")
 * How: Divides bytes by 1024 repeatedly until reaching appropriate unit
 * @param bytes - File size in bytes
 * @returns Formatted string with appropriate unit (Bytes, KB, MB, GB, TB)
 */
export function formatSize(bytes: number): string {
  // Handle edge case: if size is 0, return immediately
  if (bytes === 0) return "0 Bytes";

  // Define conversion constant (1024 bytes = 1 KB)
  const k = 1024;
  // Array of unit names in ascending order
  const sizes = ["Bytes", "KB", "MB", "GB", "TB"];

  // Calculate which unit to use by finding the logarithmic position
  // Example: 2048 bytes → log(2048)/log(1024) = 1 → KB
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  // Convert bytes to the appropriate unit and format to 2 decimal places
  // Math.pow(k, i) gives us the divisor (1024^i)
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

/**
 * Generate a unique identifier using the Web Crypto API
 * Why: Create unique IDs for resumes without server-side ID generation
 * How: Uses browser's built-in crypto.randomUUID() for RFC4122 compliant UUIDs
 * @returns A unique UUID string (e.g., "550e8400-e29b-41d4-a716-446655440000")
 */
export const generateUUID = () => crypto.randomUUID();
