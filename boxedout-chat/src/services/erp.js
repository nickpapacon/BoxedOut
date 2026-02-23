// ERP Integration Service for BoxedOut
// Connects customer orders to the company ERP system
// Configure VITE_ERP_URL and VITE_ERP_API_KEY in your .env file

const ERP_BASE_URL = import.meta.env.VITE_ERP_URL || null;
const ERP_API_KEY = import.meta.env.VITE_ERP_API_KEY || '';

const generateOrderId = () =>
  `ORD-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

/**
 * Submit a new order to the ERP system.
 * Falls back to a simulated response when VITE_ERP_URL is not set.
 *
 * @param {Object} orderData
 * @param {string} orderData.companyName
 * @param {string} orderData.code
 * @param {string} orderData.item
 * @param {number} orderData.packageCount
 * @param {string} orderData.deliveryDate
 * @returns {Promise<{orderId: string, status: string, message: string}>}
 */
export const submitOrder = async (orderData) => {
  const payload = {
    companyName: orderData.companyName,
    code: orderData.code,
    item: orderData.item,
    packageCount: Number(orderData.packageCount),
    deliveryDate: orderData.deliveryDate,
    submittedAt: new Date().toISOString(),
  };

  // If no ERP URL is configured, simulate a successful response
  if (!ERP_BASE_URL) {
    await new Promise((resolve) => setTimeout(resolve, 1200));
    const orderId = generateOrderId();
    console.info('[ERP] Simulated order submission:', { orderId, ...payload });
    return {
      orderId,
      status: 'accepted',
      message: 'Order received and queued in ERP (simulated – set VITE_ERP_URL to connect to your live system).',
    };
  }

  const response = await fetch(`${ERP_BASE_URL}/api/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(ERP_API_KEY && { 'X-API-Key': ERP_API_KEY }),
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => response.statusText);
    throw new Error(`ERP rejected the order (${response.status}): ${errorText}`);
  }

  return response.json();
};

/**
 * Fetch the current status of an existing order from the ERP.
 *
 * @param {string} orderId
 * @returns {Promise<Object>}
 */
export const getOrderStatus = async (orderId) => {
  if (!ERP_BASE_URL) {
    await new Promise((resolve) => setTimeout(resolve, 600));
    return { orderId, status: 'accepted', message: 'Simulated status (no ERP URL configured).' };
  }

  const response = await fetch(`${ERP_BASE_URL}/api/orders/${orderId}`, {
    headers: {
      ...(ERP_API_KEY && { 'X-API-Key': ERP_API_KEY }),
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch order status (${response.status})`);
  }

  return response.json();
};

export default { submitOrder, getOrderStatus };
