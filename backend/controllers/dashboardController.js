import Job from '../models/Job.js';
import { JOB_STATUSES } from '../models/Job.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const dashboardStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const [statusCounts, total, recent, interviews] = await Promise.all([
    Job.aggregate([{ $match: { userId } }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
    Job.countDocuments({ userId }),
    Job.find({ userId }).sort({ createdAt: -1 }).limit(5),
    Job.find({ userId, interviewDate: { $gte: new Date() } }).sort({ interviewDate: 1 }).limit(5)
  ]);
  const byStatus = Object.fromEntries(JOB_STATUSES.map((status) => [status, 0]));
  statusCounts.forEach(({ _id, count }) => { byStatus[_id] = count; });
  const offers = byStatus.Offer;
  const interviewsAndOffers = byStatus.Interview + offers;
  return res.json({
    total,
    byStatus,
    successRate: total ? Math.round((offers / total) * 100) : 0,
    interviewConversionRate: total ? Math.round((interviewsAndOffers / total) * 100) : 0,
    recent,
    interviews
  });
});

export const dashboardAnalytics = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const from = new Date();
  from.setDate(1);
  from.setMonth(from.getMonth() - 11);
  from.setHours(0, 0, 0, 0);

  const [status, monthly, employment] = await Promise.all([
    Job.aggregate([{ $match: { userId } }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
    Job.aggregate([
      { $match: { userId, applicationDate: { $gte: from } } },
      { $group: { _id: { year: { $year: '$applicationDate' }, month: { $month: '$applicationDate' } }, count: { $sum: 1 } } }
    ]),
    Job.aggregate([{ $match: { userId } }, { $group: { _id: '$employmentType', count: { $sum: 1 } } }, { $sort: { count: -1 } }])
  ]);

  const months = [];
  for (let offset = 11; offset >= 0; offset -= 1) {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - offset);
    const key = `${date.getFullYear()}-${date.getMonth() + 1}`;
    months.push({ key, month: MONTHS[date.getMonth()], applications: 0 });
  }
  const monthlyMap = new Map(monthly.map((item) => [`${item._id.year}-${item._id.month}`, item.count]));
  months.forEach((item) => { item.applications = monthlyMap.get(item.key) || 0; delete item.key; });
  const statusMap = Object.fromEntries(JOB_STATUSES.map((name) => [name, 0]));
  status.forEach(({ _id, count }) => { statusMap[_id] = count; });
  const total = Object.values(statusMap).reduce((sum, count) => sum + count, 0);
  const interviews = statusMap.Interview + statusMap.Offer;
  return res.json({
    total,
    byStatus: Object.entries(statusMap).map(([name, value]) => ({ name, value })),
    byMonth: months,
    employmentTypes: employment.map(({ _id, count }) => ({ name: _id, value: count })),
    interviewConversionRate: total ? Math.round((interviews / total) * 100) : 0,
    offerConversionRate: total ? Math.round((statusMap.Offer / total) * 100) : 0
  });
});
