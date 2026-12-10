// Isolated and safe printing utility that prevents browser hanging/freezing
// and guarantees 100% full-width printing without left-side clipping in RTL documents.

export interface PrintOptions {
  documentTitle?: string;
  landscape?: boolean;
}

export function printDocument(elementId: string, options: string | PrintOptions = "تقرير") {
  if (typeof window === "undefined") return;

  const docTitle = typeof options === "string" ? options : options.documentTitle || "تقرير";
  const isLandscape = typeof options === "object" ? !!options.landscape : false;

  const el = document.getElementById(elementId);
  if (!el) {
    window.print();
    return;
  }

  // Remove any previously leftover print iframes
  document.querySelectorAll(".print-isolated-iframe").forEach((node) => {
    try {
      node.remove();
    } catch {
      // ignore
    }
  });

  const iframe = document.createElement("iframe");
  iframe.className = "print-isolated-iframe";
  // Give iframe real A4 printable dimensions so viewport media queries evaluate accurately
  iframe.style.position = "fixed";
  iframe.style.left = "-9999px";
  iframe.style.top = "0";
  iframe.style.width = isLandscape ? "297mm" : "210mm";
  iframe.style.height = isLandscape ? "210mm" : "297mm";
  iframe.style.border = "none";
  iframe.style.visibility = "hidden";
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    window.print();
    return;
  }

  // Clone document stylesheet links
  const styles = Array.from(document.querySelectorAll("style, link[rel='stylesheet']"))
    .map((s) => s.outerHTML)
    .join("\n");

  doc.open();
  doc.write(`
    <!DOCTYPE html>
    <html lang="ar" dir="rtl">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>${docTitle}</title>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
        <link href="https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400&family=Cairo:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
        ${styles}
        <style>
          @page {
            size: ${isLandscape ? "A4 landscape" : "A4 portrait"};
            margin: 6mm 6mm;
          }
          *, *::before, *::after {
            box-sizing: border-box !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            animation: none !important;
            transition: none !important;
          }
          html, body {
            background-color: #ffffff !important;
            color: #0f172a !important;
            font-family: 'Cairo', system-ui, -apple-system, sans-serif !important;
            padding: 0 !important;
            margin: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            overflow: visible !important;
            direction: rtl !important;
          }
          .no-print {
            display: none !important;
          }
          /* Eliminate any scroll wrappers that force left-side clipping in RTL */
          .overflow-x-auto, .overflow-y-auto, .overflow-hidden {
            overflow: visible !important;
            max-width: 100% !important;
            width: 100% !important;
          }
          #print-content-wrapper {
            width: 100% !important;
            max-width: 100% !important;
            padding: 4px 6px !important;
            margin: 0 !important;
            overflow: visible !important;
          }
          table {
            border-collapse: collapse !important;
            width: 100% !important;
            max-width: 100% !important;
            table-layout: auto !important;
            page-break-inside: auto;
          }
          tr {
            page-break-inside: avoid;
            page-break-after: auto;
          }
          th, td {
            padding: 5px 3px !important;
            font-size: 11px !important;
            line-height: 1.3 !important;
            word-break: break-word !important;
            border-color: #cbd5e1 !important;
          }
          /* Ensure header row items fit on one line without pushing left block off-screen */
          .header-row {
            display: flex !important;
            justify-content: space-between !important;
            align-items: center !important;
            width: 100% !important;
            gap: 6px !important;
          }
          .stats-row {
            display: grid !important;
            grid-template-columns: repeat(4, 1fr) !important;
            gap: 6px !important;
            width: 100% !important;
          }
          .signatures-row {
            display: grid !important;
            grid-template-columns: repeat(3, 1fr) !important;
            gap: 8px !important;
            width: 100% !important;
          }
        </style>
      </head>
      <body>
        <div id="print-content-wrapper">
          ${el.innerHTML}
        </div>
      </body>
    </html>
  `);
  doc.close();

  // Give browser layout and web fonts a moment to rasterize smoothly before triggering print
  setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } catch {
      window.print();
    } finally {
      setTimeout(() => {
        try {
          if (iframe.parentNode) {
            iframe.parentNode.removeChild(iframe);
          }
        } catch {
          // ignore
        }
      }, 3500);
    }
  }, 400);
}
