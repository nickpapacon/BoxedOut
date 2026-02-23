import { useState } from 'react';
import { submitOrder } from '../services/erp';

const INITIAL_FORM = {
  companyName: '',
  code: '',
  item: '',
  packageCount: '',
  deliveryDate: '',
};

// Minimum selectable delivery date = tomorrow
const minDate = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
};

const FieldLabel = ({ htmlFor, children, required }) => (
  <label htmlFor={htmlFor} className="block text-sm font-semibold text-gray-700 mb-1">
    {children}
    {required && <span className="text-red-500 ml-0.5">*</span>}
  </label>
);

const InputClass =
  'w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-base text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none transition';

const Order = () => {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error
  const [result, setResult] = useState(null);
  const [serverError, setServerError] = useState('');

  const validate = () => {
    const e = {};
    if (!form.companyName.trim()) e.companyName = 'Company name is required.';
    if (!form.code.trim()) e.code = 'Code is required.';
    if (!form.item.trim()) e.item = 'Item description is required.';
    if (!form.packageCount || Number(form.packageCount) < 1)
      e.packageCount = 'Enter at least 1 package.';
    if (!form.deliveryDate) e.deliveryDate = 'Delivery date is required.';
    return e;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors);
      return;
    }

    setStatus('submitting');
    setServerError('');

    try {
      const data = await submitOrder(form);
      setResult(data);
      setStatus('success');
    } catch (err) {
      setServerError(err.message || 'Unexpected error. Please try again.');
      setStatus('error');
    }
  };

  const handleReset = () => {
    setForm(INITIAL_FORM);
    setErrors({});
    setResult(null);
    setServerError('');
    setStatus('idle');
  };

  // ── Success screen ────────────────────────────────────────────────────────
  if (status === 'success' && result) {
    return (
      <div className="min-h-full flex items-center justify-center p-6">
        <div className="w-full max-w-sm bg-white rounded-2xl shadow-lg p-8 text-center">
          {/* Checkmark */}
          <div className="mx-auto mb-4 flex items-center justify-center w-16 h-16 rounded-full bg-green-100">
            <svg className="w-9 h-9 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
          </div>

          <h2 className="text-xl font-bold text-gray-900 mb-1">Order Submitted!</h2>
          <p className="text-sm text-gray-500 mb-5">{result.message}</p>

          <div className="bg-gray-50 rounded-xl p-4 text-left space-y-2 mb-6">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Order ID</span>
              <span className="font-mono font-semibold text-indigo-600">{result.orderId}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Company</span>
              <span className="font-medium text-gray-800">{form.companyName}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Code</span>
              <span className="font-medium text-gray-800">{form.code}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Item</span>
              <span className="font-medium text-gray-800 text-right max-w-[55%] break-words">{form.item}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Packages</span>
              <span className="font-medium text-gray-800">{form.packageCount}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Delivery</span>
              <span className="font-medium text-gray-800">{form.deliveryDate}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">ERP Status</span>
              <span className="inline-flex items-center gap-1 font-semibold text-green-600 capitalize">
                <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
                {result.status}
              </span>
            </div>
          </div>

          <button
            onClick={handleReset}
            className="w-full py-3 rounded-xl bg-indigo-600 text-white font-semibold text-base hover:bg-indigo-700 active:scale-95 transition"
          >
            Place Another Order
          </button>
        </div>
      </div>
    );
  }

  // ── Order form ────────────────────────────────────────────────────────────
  return (
    <div className="min-h-full bg-gray-50 p-4 md:p-8">
      <div className="w-full max-w-lg mx-auto">

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">New Order</h1>
          <p className="text-sm text-gray-500 mt-1">Fill in the details below — your order will be sent directly to the ERP.</p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-5">

          {/* Company Name */}
          <div>
            <FieldLabel htmlFor="companyName" required>Company Name</FieldLabel>
            <input
              id="companyName"
              name="companyName"
              type="text"
              autoComplete="organization"
              placeholder="e.g. Acme Corp"
              value={form.companyName}
              onChange={handleChange}
              className={InputClass}
            />
            {errors.companyName && (
              <p className="mt-1 text-xs text-red-600">{errors.companyName}</p>
            )}
          </div>

          {/* Code */}
          <div>
            <FieldLabel htmlFor="code" required>Code</FieldLabel>
            <input
              id="code"
              name="code"
              type="text"
              placeholder="e.g. CUST-00123 or SKU-456"
              value={form.code}
              onChange={handleChange}
              className={InputClass}
            />
            {errors.code && (
              <p className="mt-1 text-xs text-red-600">{errors.code}</p>
            )}
          </div>

          {/* What (Item) */}
          <div>
            <FieldLabel htmlFor="item" required>What</FieldLabel>
            <textarea
              id="item"
              name="item"
              rows={3}
              placeholder="Describe the item(s) you want to order…"
              value={form.item}
              onChange={handleChange}
              className={`${InputClass} resize-none`}
            />
            {errors.item && (
              <p className="mt-1 text-xs text-red-600">{errors.item}</p>
            )}
          </div>

          {/* How Many Packages */}
          <div>
            <FieldLabel htmlFor="packageCount" required>How Many Packages</FieldLabel>
            <input
              id="packageCount"
              name="packageCount"
              type="number"
              inputMode="numeric"
              min="1"
              placeholder="e.g. 10"
              value={form.packageCount}
              onChange={handleChange}
              className={InputClass}
            />
            {errors.packageCount && (
              <p className="mt-1 text-xs text-red-600">{errors.packageCount}</p>
            )}
          </div>

          {/* Delivery Date */}
          <div>
            <FieldLabel htmlFor="deliveryDate" required>Delivery Date</FieldLabel>
            <input
              id="deliveryDate"
              name="deliveryDate"
              type="date"
              min={minDate()}
              value={form.deliveryDate}
              onChange={handleChange}
              className={InputClass}
            />
            {errors.deliveryDate && (
              <p className="mt-1 text-xs text-red-600">{errors.deliveryDate}</p>
            )}
          </div>

          {/* Server error */}
          {status === 'error' && serverError && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-4">
              <p className="text-sm text-red-700">{serverError}</p>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={status === 'submitting'}
            className="w-full py-3.5 rounded-xl bg-indigo-600 text-white font-semibold text-base
              hover:bg-indigo-700 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
          >
            {status === 'submitting' ? (
              <>
                <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                Sending to ERP…
              </>
            ) : (
              'Submit Order'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Order;
