import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface ExportOptions {
  filename?: string;
  quality?: number;
  scale?: number;
}

export async function exportReportAsPDF(
  element: HTMLElement,
  options: ExportOptions = {}
): Promise<void> {
  const {
    filename = 'Morphie_Clinical_Report',
    quality = 0.95,
    scale = 2,
  } = options;

  // Temporarily force print-friendly styles
  element.classList.add('pdf-rendering');

  try {
    const canvas = await html2canvas(element, {
      scale,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      logging: false,
      // Wait for fonts and images
      onclone: (clonedDoc) => {
        const el = clonedDoc.querySelector('.report-container') as HTMLElement;
        if (el) {
          el.style.borderRadius = '0';
          el.style.border = 'none';
          el.style.boxShadow = 'none';
        }
        // Force all text visible for PDF
        clonedDoc.querySelectorAll('*').forEach((node) => {
          const htmlNode = node as HTMLElement;
          if (htmlNode.style) {
            const computed = clonedDoc.defaultView?.getComputedStyle(htmlNode);
            if (computed && computed.color === 'rgba(0, 0, 0, 0)') {
              htmlNode.style.color = '#000';
            }
          }
        });
      },
    });

    const imgData = canvas.toDataURL('image/jpeg', quality);
    const imgWidth = canvas.width;
    const imgHeight = canvas.height;

    // A4 dimensions in points (72 DPI)
    const pdfWidth = 210; // mm
    const pdfHeight = 297; // mm
    const margin = 10; // mm

    const contentWidth = pdfWidth - 2 * margin;
    const contentHeight = (imgHeight * contentWidth) / imgWidth;

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    let heightLeft = contentHeight;
    let position = margin;
    let page = 0;

    // First page
    pdf.addImage(imgData, 'JPEG', margin, position, contentWidth, contentHeight);
    heightLeft -= (pdfHeight - 2 * margin);
    page++;

    // Additional pages if content overflows
    while (heightLeft > 0) {
      pdf.addPage();
      position = margin - (page * (pdfHeight - 2 * margin));
      pdf.addImage(imgData, 'JPEG', margin, position, contentWidth, contentHeight);
      heightLeft -= (pdfHeight - 2 * margin);
      page++;
    }

    // Add footer on each page
    const totalPages = pdf.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      pdf.setPage(i);
      pdf.setFontSize(7);
      pdf.setTextColor(150);
      pdf.text(
        `Morphie • Clinical Audit Report • Page ${i} of ${totalPages}`,
        pdfWidth / 2,
        pdfHeight - 5,
        { align: 'center' }
      );
    }

    const dateStr = new Date().toISOString().split('T')[0];
    pdf.save(`${filename}_${dateStr}.pdf`);
  } finally {
    element.classList.remove('pdf-rendering');
  }
}
