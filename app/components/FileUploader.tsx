/**
 * FileUploader Component
 *
 * Purpose: Allow users to select PDF files via drag-and-drop or file picker
 * Features:
 * - Drag and drop support
 * - File type validation (PDF only)
 * - File size validation (max 20MB)
 * - Display selected file with name and size
 * - Remove button to clear selection
 *
 * Why drag-and-drop?: Improves UX - easier than clicking file picker
 * Why size limit?: Prevent huge files from breaking PDF.js rendering
 * Why validation?: Ensure only valid PDFs are processed
 */

import { useState, useCallback } from "react";
// react-dropzone library provides drag-drop functionality with validation
import { useDropzone } from "react-dropzone";
// Import utility function to format file sizes (e.g., "2.5 MB")
import { formatSize } from "../lib/utils";

/**
 * Props interface for FileUploader component
 * onFileSelect: Callback function when file is selected or removed
 *   Called with File object when file selected
 *   Called with null when file is removed
 */
interface FileUploaderProps {
  onFileSelect?: (file: File | null) => void;
}

/**
 * FileUploader Component
 *
 * How it works:
 * 1. User drags PDF onto component OR clicks to select file
 * 2. useDropzone validates file (type: PDF, size < 20MB)
 * 3. If valid: store in selectedFile state and call onFileSelect callback
 * 4. Display selected file with remove button OR empty upload area
 * 5. User can remove file by clicking cross button
 */
const FileUploader = ({ onFileSelect }: FileUploaderProps) => {
  // Local state to track selected file
  // Why local state: Component needs to know current file for display
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  /**
   * onDrop callback - executed when user drops/selects file
   * useCallback prevents function recreation on every render
   * Why: Performance optimization, prevents useDropzone dependency issues
   */
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      // Get first file from array (multiple: false means only 1 file)
      // || null handles case where acceptedFiles is empty
      const file = acceptedFiles[0] || null;
      // Update local state so component displays the file
      setSelectedFile(file);
      // Call parent callback so form can access the file
      // Optional chaining (?.) safely calls if callback provided
      onFileSelect?.(file);
    },
    [onFileSelect], // Dependency: re-create callback if onFileSelect changes
  );

  /**
   * Maximum file size: 20 megabytes in bytes
   * Why 20MB?: PDF.js can render large PDFs, but too large may cause memory issues
   * Calculation: 20 * 1024 * 1024 = 20,971,520 bytes
   */
  const maxFileSize = 20 * 1024 * 1024; // 20MB in bytes

  /**
   * useDropzone hook configuration
   * Returns: getRootProps, getInputProps, isDragActive
   *
   * getRootProps: Spread onto drop zone element to enable drop detection
   * getInputProps: Spread onto hidden input for file picker dialog
   * isDragActive: Boolean - true when file is being dragged over
   */
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, // Callback when file dropped
    multiple: false, // Only allow single file selection
    accept: { "application/pdf": [".pdf"] }, // Only accept PDF files
    maxSize: maxFileSize, // Reject files larger than 20MB
  });

  /**
   * Remove file handler
   * Why stopPropagation?: Prevent triggering parent drop zone when clicking button
   * How: Clears local state and calls parent callback with null
   */
  const handleRemoveFile = (e: React.MouseEvent) => {
    // Stop click from bubbling up to parent div
    // Without this, clicking remove would open file picker
    e.stopPropagation();
    // Clear selected file from state
    setSelectedFile(null);
    // Notify parent that file was removed
    onFileSelect?.(null);
  };

  return (
    // Outer container with gradient border styling
    <div className="w-full gradient-border">
      {/* 
        Drop zone container
        {...getRootProps()} spreads dropzone event handlers:
        - onDragOver, onDragLeave, onDrop, onClick handlers
        - Enables drag-drop and click-to-select functionality
      */}
      <div {...getRootProps()}>
        {/* 
          Hidden file input element
          {...getInputProps()} adds:
          - type="file"
          - accept=".pdf"
          - onChange handler
          - Hidden from view
        */}
        <input {...getInputProps()} />

        {/* Content wrapper with spacing */}
        <div className="space-y-4 cursor-pointer">
          {/* Conditional rendering: Show different UI based on file selection */}
          {selectedFile ? (
            // SHOW THIS: When file is selected
            <div
              className="uploader-selected-file"
              // Stop propagation so clicking file info doesn't open picker
              onClick={(e) => e.stopPropagation()}
            >
              {/* PDF icon */}
              <img src="/images/pdf.png" alt="pdf" className="size-10" />

              {/* File information section */}
              <div className="flex items-center space-x-3">
                <div>
                  {/* Display PDF filename, truncate if too long */}
                  <p className="text-sm font-medium text-gray-700 truncate max-w-xs">
                    {selectedFile.name}
                  </p>
                  {/* Display file size in human-readable format */}
                  <p className="text-sm text-gray-500">
                    {formatSize(selectedFile.size)}
                  </p>
                </div>
              </div>

              {/* Remove button: Clear selection and close file */}
              <button
                className="p-2 cursor-pointer"
                onClick={handleRemoveFile}
                title="Remove selected file"
              >
                <img src="/icons/cross.svg" alt="remove" className="w-4 h-4" />
              </button>
            </div>
          ) : (
            // SHOW THIS: When no file selected
            <div>
              {/* Upload icon container */}
              <div className="mx-auto w-16 h-16 flex items-center justify-center mb-2">
                {/* SVG icon with gradient colors matching brand */}
                <svg
                  width="60"
                  height="60"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <defs>
                    {/* Define gradient for icon - matches text-gradient */}
                    <linearGradient
                      id="uploadGradient"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="0%"
                    >
                      <stop offset="0%" stopColor="#AB8C95" />
                      <stop offset="50%" stopColor="#000000" />
                      <stop offset="100%" stopColor="#8E97C5" />
                    </linearGradient>
                  </defs>
                  {/* Document icon path with gradient stroke */}
                  <path
                    d="M13.5 3H12H8C6.34315 3 5 4.34315 5 6V18C5 19.6569 6.34315 21 8 21H12M13.5 3L19 8.625M13.5 3V7.625C13.5 8.17728 13.9477 8.625 14.5 8.625H19M19 8.625V11.8125"
                    stroke="url(#uploadGradient)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* Upload arrow icon path */}
                  <path
                    d="M17.5 21L17.5 15M17.5 15L20 17.5M17.5 15L15 17.5"
                    stroke="url(#uploadGradient)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              {/* Upload instructions */}
              <p className="text-lg text-gray-500">
                <span className="font-semibold">Click to upload</span> or drag &
                drop
              </p>

              {/* File type and size requirements */}
              <p className="text-lg text-gray-500">
                PDF (max {formatSize(maxFileSize)})
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Export component for use in parent (upload.tsx route)
export default FileUploader;
