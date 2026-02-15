/**
 * PDF to Image Conversion Utility
 * Purpose: Convert the first page of a PDF into a PNG image for display
 * Why: Allows preview of resume without opening PDF, improves UX
 */

/**
 * Result interface for PDF conversion operations
 * imageUrl: Temporary blob URL for displaying the image in browser
 * file: File object that can be uploaded to storage
 * error: Optional error message if conversion fails
 */
export interface PdfConversionResult {
  imageUrl: string;
  file: File | null;
  error?: string;
}

// Module-level cache for PDF.js library to avoid re-importing
let pdfjsLib: any = null;
// Flag to prevent multiple simultaneous imports
let isLoading = false;
// Promise cache to allow multiple calls to wait for same import
let loadPromise: Promise<any> | null = null;

/**
 * Lazy-load the PDF.js library
 * Why: PDF.js is large (~500KB), only load when actually needed
 * How: Dynamic import with promise caching to prevent duplicate loads
 * @returns Promise resolving to the PDF.js library
 */
async function loadPdfJs(): Promise<any> {
  // If already loaded, return cached library
  if (pdfjsLib) return pdfjsLib;
  // If currently loading, return existing promise
  if (loadPromise) return loadPromise;

  // Mark as loading to prevent duplicate imports
  isLoading = true;
  // @ts-expect-error - pdfjs-dist/build/pdf.mjs is not a module
  loadPromise = import("pdfjs-dist/build/pdf.mjs").then((lib) => {
    // Configure worker path - PDF.js uses a web worker for heavy processing
    // Worker must match the library version (5.4.530 in this case)
    lib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
    // Cache the library for future use
    pdfjsLib = lib;
    isLoading = false;
    return lib;
  });

  return loadPromise;
}

/**
 * Convert PDF file to PNG image
 * Why: Create thumbnail preview of resume for display in UI
 * How: Renders first page of PDF to canvas, then converts canvas to PNG blob
 * @param file - PDF File object to convert
 * @returns Promise with image URL, file object, or error message
 */
export async function convertPdfToImage(
  file: File,
): Promise<PdfConversionResult> {
  try {
    // Load PDF.js library (will use cached version if already loaded)
    const lib = await loadPdfJs();

    // Convert File to ArrayBuffer - PDF.js requires binary data
    const arrayBuffer = await file.arrayBuffer();
    // Parse PDF document from binary data
    const pdf = await lib.getDocument({ data: arrayBuffer }).promise;
    // Get first page of PDF (page numbering starts at 1)
    const page = await pdf.getPage(1);

    // Create viewport with 4x scale for high-quality rendering
    // Higher scale = better quality but larger file size
    const viewport = page.getViewport({ scale: 4 });
    // Create HTML canvas element to render PDF page
    const canvas = document.createElement("canvas");
    // Get 2D rendering context for drawing
    const context = canvas.getContext("2d");

    // Set canvas dimensions to match viewport
    canvas.width = viewport.width;
    canvas.height = viewport.height;

    // Enable image smoothing for better quality
    if (context) {
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "high";
    }

    // Render PDF page onto canvas
    await page.render({ canvasContext: context!, viewport }).promise;

    // Convert canvas to blob and create File object
    return new Promise((resolve) => {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            // Extract filename without .pdf extension
            const originalName = file.name.replace(/\.pdf$/i, "");
            // Create File object from blob with .png extension
            const imageFile = new File([blob], `${originalName}.png`, {
              type: "image/png",
            });

            resolve({
              // Create temporary URL for displaying image in browser
              imageUrl: URL.createObjectURL(blob),
              // File object for uploading to storage
              file: imageFile,
            });
          } else {
            // Blob creation failed
            resolve({
              imageUrl: "",
              file: null,
              error: "Failed to create image blob",
            });
          }
        },
        "image/png",
        1.0, // Maximum quality (1.0 = 100%)
      );
    });
  } catch (err) {
    // Catch any errors during conversion process
    return {
      imageUrl: "",
      file: null,
      error: `Failed to convert PDF: ${err}`,
    };
  }
}
