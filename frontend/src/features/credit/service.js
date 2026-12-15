import apiClient from '@/services/apiClient';

export const getDebtors = async () => {
  return apiClient('/debtors', {
    method: 'GET',
  });
};

export const addCreditTransaction = async (customerName, phoneNumber, amount, description, dueDate) => {
  return apiClient('/debtors/credit', {
    method: 'POST',
    body: JSON.stringify({ customerName, phoneNumber, amount, description, dueDate }),
  });
};

export const logRepayment = async (debtorId, amount, description) => {
  return apiClient(`/debtors/${debtorId}/resolve`, {
    method: 'POST',
    body: JSON.stringify({ amount, description }),
  });
};

/**
 * Resolves an active credit (supports partial or full settlement)
 * and records an incoming financial transaction in sales/revenue.
 */
export const resolveCredit = async (debtorId, amount, description) => {
  return apiClient(`/debtors/${debtorId}/resolve`, {
    method: 'POST',
    body: JSON.stringify({ amount, description }),
  });
};

/**
 * Saves the customer's WhatsApp number so reminders can reach them.
 */
export const updateDebtorPhone = async (debtorId, phoneNumber) => {
  return apiClient(`/debtors/${debtorId}/phone`, {
    method: 'PATCH',
    body: JSON.stringify({ phoneNumber }),
  });
};

/**
 * Logs a reminder for a debtor and checks 24h cooldown
 */
export const logReminder = async (debtorId, channel, message) => {
  return apiClient(`/debtors/${debtorId}/remind`, {
    method: 'POST',
    body: JSON.stringify({ channel, message }),
  });
};
