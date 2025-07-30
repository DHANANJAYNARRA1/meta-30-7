// server/utils/generateUniqueId.js

export const generateUniqueId = (userType) => {
  const prefixes = {
    Founder: 'FNB',
    Investor: 'INV',
    Mentor: 'MTR',
    Organization: 'ORG',
    Other: 'OTH',
    'Knowledge Investor': 'KINV',
    'Finance Investor': 'FINV',
    Admin: 'ADM',
    SuperAdmin: 'SUP',
  };

  const prefix = prefixes[userType] || 'USR';
  const timestamp = Date.now().toString().slice(-6);
  return `${prefix}-${timestamp}`;
};
