function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getDebtorOwnerFilter(user) {
  const ownership = [{ merchantUser: user._id }];

  if (user.email) {
    ownership.push({
      merchantUser: { $exists: false },
      merchantEmail: new RegExp(`^${escapeRegex(user.email)}$`, 'i'),
    });
  }

  return { $or: ownership };
}

module.exports = { escapeRegex, getDebtorOwnerFilter };
