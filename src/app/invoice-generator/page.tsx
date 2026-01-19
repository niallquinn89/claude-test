'use client';

import { useState, useRef } from 'react';
import InvoiceForm from './components/InvoiceForm';
import InvoicePreview from './components/InvoicePreview';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export interface InvoiceData {
  invoiceNumber: string;
  date: string;
  recipientName: string;
  recipientEmail: string;
  companyName: string;
  nif: string;
  description: string;
  cost: string;
  paymentMethod: string;
  lastFourDigits: string;
  paymentDate: string;
}

export default function InvoiceGeneratorPage() {
  const [invoiceData, setInvoiceData] = useState<InvoiceData | null>(null);
  const invoiceRef = useRef<HTMLDivElement>(null);

  const handleGenerateInvoice = (data: InvoiceData) => {
    setInvoiceData(data);
  };

  const handleDownloadPDF = async () => {
    if (!invoiceRef.current) return;

    try {
      const canvas = await html2canvas(invoiceRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      const imgX = (pdfWidth - imgWidth * ratio) / 2;
      const imgY = 0;

      pdf.addImage(
        imgData,
        'PNG',
        imgX,
        imgY,
        imgWidth * ratio,
        imgHeight * ratio
      );

      pdf.save(`BaseLang-Invoice-${invoiceData?.invoiceNumber}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF. Please try again.');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">
          BaseLang Invoice Generator
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <InvoiceForm onGenerate={handleGenerateInvoice} />
          </div>

          <div>
            {invoiceData && (
              <div className="space-y-4">
                <div className="flex gap-4 print:hidden">
                  <button
                    onClick={handleDownloadPDF}
                    className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                  >
                    Download PDF
                  </button>
                  <button
                    onClick={handlePrint}
                    className="flex-1 bg-gray-600 text-white px-6 py-3 rounded-lg hover:bg-gray-700 transition-colors font-medium"
                  >
                    Print
                  </button>
                </div>

                <div ref={invoiceRef}>
                  <InvoicePreview data={invoiceData} />
                </div>
              </div>
            )}

            {!invoiceData && (
              <div className="bg-white rounded-lg shadow-sm p-12 text-center text-gray-500">
                <p className="text-lg">Fill in the form to generate an invoice</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
