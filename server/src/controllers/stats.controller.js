import { getDashboardStats } from '../services/stats.service.js';

export async function getStats(req, res) {
  res.json({ data: await getDashboardStats(req.user._id) });
}
