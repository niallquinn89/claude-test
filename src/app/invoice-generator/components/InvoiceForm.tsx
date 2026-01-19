'use client';

import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import type { InvoiceData } from '../page';

interface InvoiceFormProps {
  onGenerate: (data: InvoiceData) => void;
}

export default function InvoiceForm({ onGenerate }: InvoiceFormProps) {
  const [formData, setFormData] = useState({
    recipientName: '',
    recipientEmail: '',
    companyName: '',
    nif: '',
    description: 'Real World subscription',
    cost: '',
    paymentMethod: 'MasterCard',
    lastFourDigits: '',
    paymentDate: format(new Date(), 'yyyy-MM-dd'),
  });

  const [invoiceNumber, setInvoiceNumber] = useState<number>(1);

  useEffect(() => {
    const savedInvoiceNumber = localStorage.getItem('lastInvoiceNumber');
    if (savedInvoiceNumber) {
      setInvoiceNumber(parseInt(savedInvoiceNumber) + 1);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const invoiceData: InvoiceData = {
      invoiceNumber: invoiceNumber.toString(),
      date: format(new Date(), 'EEEE, MMMM d, yyyy'),
      recipientName: formData.recipientName,
      recipientEmail: formData.recipientEmail,
      companyName: formData.companyName,
      nif: formData.nif,
      description: formData.description,
      cost: formData.cost,
      paymentMethod: formData.paymentMethod,
      lastFourDigits: formData.lastFourDigits,
      paymentDate: format(new Date(formData.paymentDate), 'MMMM do, yyyy'),
    };

    localStorage.setItem('lastInvoiceNumber', invoiceNumber.toString());
    setInvoiceNumber(invoiceNumber + 1);

    onGenerate(invoiceData);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-6">
        Invoice Details
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Invoice Number
          </label>
          <input
            type="text"
            value={invoiceNumber}
            readOnly
            className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
          />
          <p className="text-xs text-gray-500 mt-1">
            Auto-incremented from last invoice
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Recipient Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="recipientName"
            value={formData.recipientName}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="e.g., Rania Serageldin"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Recipient Email <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            name="recipientEmail"
            value={formData.recipientEmail}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="e.g., email@company.com"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Company Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="companyName"
            value={formData.companyName}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="e.g., Alian y Socios"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            NIF (Tax ID) <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="nif"
            value={formData.nif}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="e.g., B44854214"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description <span className="text-red-500">*</span>
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            required
            rows={2}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="e.g., Real World subscription"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Cost (USD) <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            name="cost"
            value={formData.cost}
            onChange={handleChange}
            required
            min="0"
            step="0.01"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="e.g., 149"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Payment Method
          </label>
          <select
            name="paymentMethod"
            value={formData.paymentMethod}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="MasterCard">MasterCard</option>
            <option value="Visa">Visa</option>
            <option value="American Express">American Express</option>
            <option value="Wire Transfer">Wire Transfer</option>
            <option value="PayPal">PayPal</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Last 4 Digits of Card
          </label>
          <input
            type="text"
            name="lastFourDigits"
            value={formData.lastFourDigits}
            onChange={handleChange}
            maxLength={4}
            pattern="[0-9]{4}"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="e.g., 3007"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Payment Date
          </label>
          <input
            type="date"
            name="paymentDate"
            value={formData.paymentDate}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium mt-6"
        >
          Generate Invoice
        </button>
      </form>
    </div>
  );
}
