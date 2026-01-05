import * as pdfjsLib from 'pdfjs-dist';

// Define the worker src.
// In Vite, we can import the worker script URL directly.
// We should check if the worker is already set to avoid re-setting it.

export const initPDFWorker = () => {
  if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
    // Use a CDN or local worker. ideally the local installed in node_modules, 
    // but Vite handling of this strict dependency is tricky without copying.
    // For simplicity and reliability in dev, we use the CDN for the matching version,
    // or we can use the `pdfjs-dist/build/pdf.worker.min.mjs` import with ?url

    // This is the cleanest Vite way:
    pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
      'pdfjs-dist/build/pdf.worker.min.mjs',
      import.meta.url
    ).toString();
  }
};
