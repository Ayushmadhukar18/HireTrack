/** Pipeline stages, in the order they appear on the board. */
export const STATUSES = ['wishlist', 'applied', 'interview', 'offer', 'rejected'];

/** Stages that count as "the company responded" for analytics. */
export const RESPONSE_STATUSES = ['interview', 'offer', 'rejected'];

export const PRIORITIES = ['low', 'medium', 'high'];
export const WORK_TYPES = ['remote', 'hybrid', 'onsite'];
export const EMPLOYMENT_TYPES = ['full-time', 'part-time', 'contract', 'internship'];
export const SOURCES = ['linkedin', 'company-site', 'referral', 'indeed', 'glassdoor', 'wellfound', 'other'];
