// server/utils/generateUniqueId.js
import Counter from '../models/Counter.js';

export const generateUniqueId = async (userType) => {
  const prefixes = {
    Founder: 'FND',
    Investor: 'INV',
    Mentor: 'MTR',
    Organization: 'ORG',
    Other: 'OTH',
    'Knowledge Investor': 'KNV',
    'Finance Investor': 'FNV',
    Admin: 'ADM',
    SuperAdmin: 'SUP',
  };

  const prefix = prefixes[userType] || 'USR';
  
  // Get the next sequence number for this user type
  const counter = await Counter.findByIdAndUpdate(
    { _id: `${prefix}_counter` },
    { $inc: { sequence_value: 1 } },
    { new: true, upsert: true }
  );
  
  // Format the sequence number with leading zeros (001, 002, etc.)
  const sequenceNumber = counter.sequence_value.toString().padStart(3, '0');
  
  return `${prefix}${sequenceNumber}`;
};
