export function groupHistoryTransactions(transactions, now = new Date()) {
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfYesterday = new Date(startOfToday);
  startOfYesterday.setDate(startOfYesterday.getDate() - 1);
  const startOfWeek = new Date(startOfToday);
  startOfWeek.setDate(startOfWeek.getDate() - 7);

  const groups = {
    today: [],
    yesterday: [],
    week: [],
    all: [],
  };

  for (const transaction of transactions || []) {
    const transactionDate = transaction.rawDate ? new Date(transaction.rawDate) : now;
    groups.all.push(transaction);

    if (transactionDate >= startOfToday) {
      groups.today.push(transaction);
    } else if (transactionDate >= startOfYesterday) {
      groups.yesterday.push(transaction);
    } else if (transactionDate >= startOfWeek) {
      groups.week.push(transaction);
    }
  }

  return groups;
}
