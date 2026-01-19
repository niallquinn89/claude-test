'use client';

import type { InvoiceData } from '../page';

interface InvoicePreviewProps {
  data: InvoiceData;
}

export default function InvoicePreview({ data }: InvoicePreviewProps) {
  return (
    <div className="bg-white p-12 rounded-lg shadow-lg" style={{ maxWidth: '800px' }}>
      {/* Blue header bar */}
      <div
        className="h-2 -mx-12 -mt-12 mb-8 rounded-t-lg"
        style={{ backgroundColor: '#3B7EA1' }}
      />

      {/* Logo */}
      <div className="flex justify-end mb-12">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded flex items-center justify-center"
            style={{ backgroundColor: '#2C5F7F' }}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="w-6 h-6"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12 2L4 6V12C4 17 7 21 12 22C17 21 20 17 20 12V6L12 2Z"
                fill="white"
              />
            </svg>
          </div>
          <span
            className="text-2xl font-semibold"
            style={{ color: '#2C5F7F' }}
          >
            baselang
          </span>
        </div>
      </div>

      {/* Company and recipient information */}
      <div className="grid grid-cols-2 gap-8 mb-8">
        <div className="text-sm text-gray-700 space-y-1">
          <p className="font-semibold">BaseLang, LLC, 401 E.</p>
          <p>Jackson Street, Suite</p>
          <p>2340, Tampa, FL 33602,</p>
          <p>United States</p>
          <p className="mt-2">+57 604 5006481</p>
          <p className="mt-4 font-semibold">Invoice {data.invoiceNumber}</p>
          <p className="mt-4 text-blue-600">support@baselang.com</p>
        </div>

        <div className="text-sm text-gray-700 space-y-1">
          <p>For: {data.recipientName}</p>
          <p>Email: {data.recipientEmail}</p>
          <p>Company name: {data.companyName}</p>
          <p>NIF: {data.nif}</p>
          <p className="mt-4">Date: {data.date}</p>
        </div>
      </div>

      {/* Invoice table */}
      <div className="mb-8">
        <div
          className="grid grid-cols-2 px-4 py-3 font-semibold text-white"
          style={{ backgroundColor: '#3B7EA1' }}
        >
          <div>Description</div>
          <div className="text-right">Cost</div>
        </div>

        <div className="grid grid-cols-2 px-4 py-3 border-b border-gray-300">
          <div className="text-gray-700">{data.description}</div>
          <div className="text-right text-gray-700">$ {data.cost}</div>
        </div>

        <div className="grid grid-cols-2 px-4 py-3 font-semibold border-t-2 border-gray-900">
          <div>Total</div>
          <div className="text-right">USD {data.cost}</div>
        </div>
      </div>

      {/* Payment confirmation text */}
      <div className="text-sm text-gray-700 leading-relaxed">
        <p>
          This invoice confirms that the above student paid ${data.cost} USD
          towards Real World Online (Spanish Classes) with the {data.paymentMethod}{' '}
          ending in {data.lastFourDigits} on {data.paymentDate}. Thank you,
          Baselang
        </p>
      </div>

      {/* Footer blue bar */}
      <div
        className="h-2 -mx-12 -mb-12 mt-24 rounded-b-lg"
        style={{ backgroundColor: '#3B7EA1' }}
      />
    </div>
  );
}
