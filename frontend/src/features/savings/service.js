import apiClient from '@/services/apiClient';

export async function getTodaySavingsPlan() {
  const plan = await apiClient('/savings/today');
  if (!plan?.recommendation) {
    throw new Error('The server returned an invalid savings plan.');
  }
  return plan;
}

export async function confirmSavingsDecision(action, customAmount = 0) {
  const result = await apiClient('/savings/confirm', {
    method: 'POST',
    body: JSON.stringify({ action, customAmount }),
  });
  if (!result?.record) {
    throw new Error('The server did not confirm the savings decision.');
  }
  return result;
}

export async function getSavingsHistory() {
  const history = await apiClient('/savings/history');
  if (!Array.isArray(history)) {
    throw new Error('The server returned invalid savings history.');
  }
  return history;
}
