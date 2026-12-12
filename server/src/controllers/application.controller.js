import { STATUSES } from '../constants.js';
import { Application } from '../models/Application.js';
import { ApiError } from '../utils/ApiError.js';
import { toCsv } from '../utils/csv.js';

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function buildFilter(userId, { q, status, priority, workType, source }) {
  const filter = { user: userId };
  if (status?.length) filter.status = { $in: status };
  if (priority?.length) filter.priority = { $in: priority };
  if (workType?.length) filter.workType = { $in: workType };
  if (source?.length) filter.source = { $in: source };
  if (q) {
    const pattern = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ company: pattern }, { position: pattern }, { location: pattern }, { tags: pattern }];
  }
  return filter;
}

async function findOwned(userId, id) {
  const application = await Application.findOne({ _id: id, user: userId });
  if (!application) throw ApiError.notFound('Application not found');
  return application;
}

/** The order value that puts a card at the top of a column. */
async function topOrder(userId, status) {
  const first = await Application.findOne({ user: userId, status }).sort({ order: 1 }).select('order').lean();
  return first ? first.order - 1 : 0;
}

export async function listApplications(req, res) {
  const { sort, page, limit, ...filters } = req.valid.query;
  const filter = buildFilter(req.user._id, filters);
  const sortField = sort.replace('-', '');
  const sortSpec = { [sortField]: sort.startsWith('-') ? -1 : 1, _id: 1 };

  const [data, total] = await Promise.all([
    Application.find(filter)
      .sort(sortSpec)
      .skip((page - 1) * limit)
      .limit(limit),
    Application.countDocuments(filter),
  ]);

  res.json({ data, pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) } });
}

/** All applications grouped by stage, each column sorted by its board order. */
export async function getBoard(req, res) {
  const { sort: _sort, page: _page, limit: _limit, ...filters } = req.valid.query;
  const applications = await Application.find(buildFilter(req.user._id, filters))
    .sort({ order: 1, createdAt: -1 })
    .limit(1000);

  const columns = Object.fromEntries(STATUSES.map((status) => [status, []]));
  for (const app of applications) columns[app.status].push(app);
  res.json({ columns });
}

export async function getApplication(req, res) {
  res.json({ data: await findOwned(req.user._id, req.valid.params.id) });
}

export async function createApplication(req, res) {
  const status = req.valid.body.status ?? 'applied';
  const application = await Application.create({
    ...req.valid.body,
    status,
    user: req.user._id,
    order: await topOrder(req.user._id, status),
  });
  res.status(201).json({ data: application });
}

export async function updateApplication(req, res) {
  const application = await findOwned(req.user._id, req.valid.params.id);
  const { status } = req.valid.body;
  if (status && status !== application.status) {
    application.order = await topOrder(req.user._id, status);
  }
  application.set(req.valid.body);
  await application.save();
  res.json({ data: application });
}

export async function deleteApplication(req, res) {
  const application = await findOwned(req.user._id, req.valid.params.id);
  await application.deleteOne();
  res.status(204).end();
}

/**
 * Moves a card to `index` inside the `status` column (drag and drop on the board).
 * The server renumbers the destination column so ordering stays consistent.
 */
export async function moveApplication(req, res) {
  const { status, index } = req.valid.body;
  const application = await findOwned(req.user._id, req.valid.params.id);

  const siblings = await Application.find({ user: req.user._id, status, _id: { $ne: application._id } })
    .sort({ order: 1, createdAt: -1 })
    .select('_id')
    .lean();

  const ordered = siblings.map((s) => s._id);
  ordered.splice(Math.min(index, ordered.length), 0, application._id);

  application.status = status;
  application.order = ordered.findIndex((id) => id.equals(application._id));
  await application.save();

  const updates = ordered
    .map((id, position) => ({ id, position }))
    .filter(({ id }) => !id.equals(application._id))
    .map(({ id, position }) => ({ updateOne: { filter: { _id: id }, update: { $set: { order: position } } } }));
  // Renumbering neighbours is not a real edit, so keep their updatedAt untouched.
  if (updates.length) await Application.bulkWrite(updates, { timestamps: false });

  res.json({ data: application });
}

/** Follow-ups that are overdue or due within the next `days` days. */
export async function getReminders(req, res) {
  const { days } = req.valid.query;
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const horizon = new Date(startOfToday.getTime() + (days + 1) * 86_400_000);

  const reminders = await Application.find({
    user: req.user._id,
    status: { $nin: ['rejected'] },
    followUpAt: { $ne: null, $lt: horizon },
  }).sort({ followUpAt: 1 });

  res.json({
    overdue: reminders.filter((a) => a.followUpAt < startOfToday),
    upcoming: reminders.filter((a) => a.followUpAt >= startOfToday),
  });
}

export async function exportApplications(req, res) {
  const applications = await Application.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();
  const csv = toCsv(applications, [
    { header: 'Company', value: (a) => a.company },
    { header: 'Position', value: (a) => a.position },
    { header: 'Status', value: (a) => a.status },
    { header: 'Priority', value: (a) => a.priority },
    { header: 'Location', value: (a) => a.location },
    { header: 'Work type', value: (a) => a.workType },
    { header: 'Source', value: (a) => a.source },
    { header: 'Salary min', value: (a) => a.salaryMin },
    { header: 'Salary max', value: (a) => a.salaryMax },
    { header: 'Currency', value: (a) => a.currency },
    { header: 'Applied', value: (a) => a.appliedAt },
    { header: 'Follow up', value: (a) => a.followUpAt },
    { header: 'Contact', value: (a) => a.contactName },
    { header: 'Contact email', value: (a) => a.contactEmail },
    { header: 'Job URL', value: (a) => a.jobUrl },
    { header: 'Tags', value: (a) => a.tags.join('; ') },
  ]);

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="applications-${new Date().toISOString().slice(0, 10)}.csv"`,
  );
  res.send(csv);
}
