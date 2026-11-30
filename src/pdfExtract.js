import * as pdfjsLib from 'pdfjs-dist';

// Point the worker at the bundled worker file shipped with pdfjs-dist
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.mjs',
  import.meta.url,
).toString();

/**
 * Extract plain text from every page of a PDF ArrayBuffer.
 * Returns { text, pageCount }.
 * Throws an error if the PDF cannot be read.
 * Returns an empty string when the PDF contains no text layer (scanned).
 */
export async function extractTextFromPDF(arrayBuffer) {
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;
  const pageCount = pdf.numPages;

  const pageTexts = [];
  for (let i = 1; i <= pageCount; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items.map((item) => item.str).join(' ');
    pageTexts.push(pageText);
  }

  const text = pageTexts.join('\n');
  return { text: text.trim(), pageCount };
}
