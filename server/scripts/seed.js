/**
 * Seeds a demo account with realistic applications so the dashboard has data.
 *   npm run seed            -> creates/refreshes demo@hiretrack.dev / Demo1234
 */
import mongoose from 'mongoose';
import { env } from '../src/config/env.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { Application } from '../src/models/Application.js';
import { User } from '../src/models/User.js';

const DAY = 86_400_000;
const DEMO = { name: 'Alex Morgan', email: 'demo@hiretrack.dev', password: 'Demo1234' };

// [company, position, location, workType, source, priority, salaryMin, salaryMax, path, appliedDaysAgo, tags]
// `path` is the list of stages the application went through; the last one is the current stage.
const ROWS = [
  [
    'Northwind Labs',
    'Senior Frontend Engineer',
    'Berlin, DE',
    'hybrid',
    'linkedin',
    'high',
    85000,
    105000,
    ['applied', 'interview', 'offer'],
    40,
    ['react', 'typescript'],
  ],
  [
    'Lumen Analytics',
    'Full Stack Developer',
    'Remote',
    'remote',
    'referral',
    'high',
    90000,
    120000,
    ['applied', 'interview'],
    12,
    ['node', 'mongodb'],
  ],
  [
    'Brightpath Health',
    'Software Engineer II',
    'Austin, TX',
    'onsite',
    'company-site',
    'medium',
    110000,
    135000,
    ['applied', 'interview'],
    18,
    ['react'],
  ],
  [
    'Cobalt Systems',
    'Backend Engineer',
    'Remote',
    'remote',
    'wellfound',
    'medium',
    95000,
    115000,
    ['applied', 'rejected'],
    33,
    ['node', 'aws'],
  ],
  [
    'Orchard & Co',
    'React Developer',
    'London, UK',
    'hybrid',
    'linkedin',
    'medium',
    60000,
    75000,
    ['applied'],
    6,
    ['react'],
  ],
  [
    'Pinecrest Finance',
    'JavaScript Engineer',
    'New York, NY',
    'onsite',
    'indeed',
    'low',
    120000,
    140000,
    ['applied', 'rejected'],
    52,
    ['fintech'],
  ],
  [
    'Helios Robotics',
    'Web Platform Engineer',
    'Munich, DE',
    'hybrid',
    'company-site',
    'high',
    80000,
    98000,
    ['applied', 'interview'],
    9,
    ['typescript', 'graphql'],
  ],
  [
    'Driftwood Studio',
    'Frontend Developer',
    'Remote',
    'remote',
    'glassdoor',
    'low',
    55000,
    70000,
    ['applied'],
    3,
    ['vue', 'css'],
  ],
  [
    'Quartz Logistics',
    'MERN Stack Developer',
    'Toronto, CA',
    'hybrid',
    'linkedin',
    'medium',
    85000,
    100000,
    ['applied', 'interview', 'rejected'],
    45,
    ['mern'],
  ],
  [
    'Atlas Learning',
    'Software Engineer',
    'Remote',
    'remote',
    'referral',
    'high',
    100000,
    125000,
    ['applied', 'interview'],
    21,
    ['edtech', 'node'],
  ],
  [
    'Ember Payments',
    'Full Stack Engineer',
    'Dublin, IE',
    'onsite',
    'linkedin',
    'medium',
    70000,
    90000,
    ['applied'],
    15,
    ['fintech', 'react'],
  ],
  [
    'Saffron Foods',
    'Junior Web Developer',
    'Remote',
    'remote',
    'indeed',
    'low',
    45000,
    55000,
    ['applied', 'rejected'],
    60,
    [],
  ],
  [
    'Meridian Cloud',
    'Node.js Developer',
    'Amsterdam, NL',
    'hybrid',
    'wellfound',
    'medium',
    75000,
    92000,
    ['applied'],
    1,
    ['node', 'docker'],
  ],
  [
    'Tidewater Media',
    'UI Engineer',
    'Los Angeles, CA',
    'onsite',
    'company-site',
    'medium',
    115000,
    130000,
    ['applied', 'rejected'],
    27,
    ['design-systems'],
  ],
  [
    'Granite Security',
    'Application Engineer',
    'Remote',
    'remote',
    'linkedin',
    'high',
    105000,
    130000,
    ['applied', 'interview'],
    8,
    ['security'],
  ],
  [
    'Verdant Energy',
    'Software Developer',
    'Denver, CO',
    'hybrid',
    'glassdoor',
    'low',
    90000,
    105000,
    ['applied'],
    24,
    ['climate'],
  ],
  [
    'Nimbus AI',
    'Frontend Engineer',
    'San Francisco, CA',
    'onsite',
    'referral',
    'high',
    150000,
    180000,
    ['applied', 'interview', 'offer'],
    30,
    ['ai', 'react'],
  ],
  ['Kestrel Travel', 'Web Developer', 'Remote', 'remote', 'indeed', 'medium', 65000, 80000, ['applied'], 37, []],
  [
    'Harbor Bank',
    'Full Stack Developer',
    'Chicago, IL',
    'onsite',
    'linkedin',
    'low',
    95000,
    110000,
    ['applied', 'rejected'],
    70,
    ['fintech'],
  ],
  [
    'Polaris Games',
    'Tools Engineer',
    'Remote',
    'remote',
    'wellfound',
    'medium',
    80000,
    100000,
    ['applied', 'interview'],
    4,
    ['gamedev'],
  ],
  [
    'Juniper Health',
    'React Native Developer',
    'Remote',
    'remote',
    'company-site',
    'medium',
    null,
    null,
    ['wishlist'],
    null,
    ['mobile'],
  ],
  [
    'Solstice Labs',
    'Staff Engineer',
    'Remote',
    'remote',
    'referral',
    'high',
    170000,
    200000,
    ['wishlist'],
    null,
    ['leadership'],
  ],
  [
    'Copperleaf',
    'Platform Engineer',
    'Seattle, WA',
    'hybrid',
    'linkedin',
    'medium',
    140000,
    165000,
    ['wishlist'],
    null,
    ['kubernetes'],
  ],
  [
    'Bluebird Retail',
    'E-commerce Developer',
    'Remote',
    'remote',
    'other',
    'low',
    70000,
    85000,
    ['wishlist'],
    null,
    ['shopify'],
  ],
  [
    'Aurora Maps',
    'Geospatial Web Developer',
    'Oslo, NO',
    'hybrid',
    'company-site',
    'medium',
    75000,
    90000,
    ['applied'],
    10,
    ['maps'],
  ],
  [
    'Fernway Insurance',
    'Software Engineer',
    'Remote',
    'remote',
    'indeed',
    'low',
    85000,
    95000,
    ['applied', 'rejected'],
    80,
    [],
  ],
];

const NOTES = {
  interview: 'Recruiter screen went well. Technical round focuses on system design and a live coding exercise.',
  offer: 'Verbal offer received. Waiting for written contract; negotiate start date and remote days.',
  rejected: 'Position filled internally. Asked to keep in touch for future roles.',
  applied: 'Tailored resume to highlight MERN projects and testing experience.',
  wishlist: 'Opening expected next quarter. Prepare portfolio case study before applying.',
};

function currencyFor(location) {
  if (/, (DE|NL|IE)$/.test(location)) return 'EUR';
  if (location.endsWith(', UK')) return 'GBP';
  if (location.endsWith(', NO')) return 'NOK';
  if (location.endsWith(', CA') && !location.includes('San Francisco') && !location.includes('Los Angeles'))
    return 'CAD';
  return 'USD';
}

function buildApplication(userId, row, index, now) {
  const [company, position, location, workType, source, priority, salaryMin, salaryMax, path, appliedDaysAgo, tags] =
    row;
  const status = path.at(-1);
  const appliedAt = appliedDaysAgo == null ? null : new Date(now - appliedDaysAgo * DAY);
  const created = appliedAt ?? new Date(now - (index + 2) * DAY);

  // Spread later stages between the application date and today.
  const span = appliedDaysAgo ? Math.max(appliedDaysAgo - 1, path.length) : 0;
  const history = path.map((stage, i) => ({
    status: stage,
    at: i === 0 ? created : new Date(created.getTime() + Math.round((span * i) / path.length) * DAY),
  }));

  let followUpAt = null;
  let followUpNote = '';
  if (status === 'interview') {
    followUpAt = new Date(now + ((index % 5) - 1) * DAY);
    followUpNote = 'Send thank-you note and confirm next round';
  } else if (status === 'applied' && appliedDaysAgo >= 7) {
    followUpAt = new Date(now + ((index % 4) - 2) * DAY);
    followUpNote = 'Follow up with the recruiter on LinkedIn';
  } else if (status === 'offer') {
    followUpAt = new Date(now + 2 * DAY);
    followUpNote = 'Reply to the offer';
  }

  return {
    user: userId,
    company,
    position,
    location,
    workType,
    source,
    priority,
    salaryMin,
    salaryMax,
    currency: currencyFor(location),
    jobUrl: `https://careers.example.com/${company.toLowerCase().replace(/[^a-z]+/g, '-')}`,
    status,
    appliedAt,
    followUpAt,
    followUpNote,
    contactName: index % 3 === 0 ? ['Priya Shah', 'Jordan Lee', 'Sam Okafor', 'Maria Rossi'][index % 4] : '',
    contactEmail: index % 3 === 0 ? `talent@${company.toLowerCase().replace(/[^a-z]+/g, '')}.example.com` : '',
    notes: NOTES[status],
    tags,
    order: index,
    history,
    createdAt: created,
    updatedAt: history.at(-1).at,
  };
}

async function seed() {
  await connectDB(env.mongoUri);

  let user = await User.findOne({ email: DEMO.email });
  if (!user) user = await User.create(DEMO);
  await Application.deleteMany({ user: user._id });

  const now = Date.now();
  const docs = ROWS.map((row, i) => buildApplication(user._id, row, i, now));
  // insertMany skips save hooks, so the hand-built history and timestamps are kept.
  await Application.insertMany(docs, { timestamps: false });

  console.log(`[seed] ${docs.length} applications for ${DEMO.email} / ${DEMO.password}`);
  await disconnectDB();
}

seed().catch(async (err) => {
  console.error('[seed] failed:', err);
  await mongoose.disconnect();
  process.exit(1);
});
