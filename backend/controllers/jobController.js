import Job from '../models/Job.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const writableFields = [
  'companyName', 'jobTitle', 'description', 'location', 'employmentType', 'workMode',
  'salary', 'applicationDate', 'source', 'status', 'interviewDate', 'jobUrl', 'notes'
];
const jobFields = (body) => Object.fromEntries(
  writableFields.filter((field) => Object.hasOwn(body, field)).map((field) => [field, body[field]])
);

export const listJobs = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status, employmentType, search, sort = 'newest' } = req.query;
  const filter = { userId: req.user._id };
  if (status) filter.status = status;
  if (employmentType) filter.employmentType = employmentType;
  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { companyName: { $regex: escaped, $options: 'i' } },
      { jobTitle: { $regex: escaped, $options: 'i' } }
    ];
  }
  const sortBy = sort === 'oldest' ? { applicationDate: 1 } : { applicationDate: -1 };
  const currentPage = Number(page);
  const perPage = Number(limit);
  const [jobs, total] = await Promise.all([
    Job.find(filter).sort(sortBy).skip((currentPage - 1) * perPage).limit(perPage),
    Job.countDocuments(filter)
  ]);
  return res.json({ jobs, pagination: { page: currentPage, limit: perPage, total, pages: Math.ceil(total / perPage) } });
});

export const getJob = asyncHandler(async (req, res) => {
  const job = await Job.findOne({ _id: req.params.id, userId: req.user._id });
  if (!job) return res.status(404).json({ message: 'Application not found.' });
  return res.json({ job });
});

export const createJob = asyncHandler(async (req, res) => {
  const job = await Job.create({ ...jobFields(req.body), userId: req.user._id });
  return res.status(201).json({ job });
});

export const updateJob = asyncHandler(async (req, res) => {
  const job = await Job.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    jobFields(req.body),
    { new: true, runValidators: true }
  );
  if (!job) return res.status(404).json({ message: 'Application not found.' });
  return res.json({ job });
});

export const updateJobStatus = asyncHandler(async (req, res) => {
  const job = await Job.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { status: req.body.status },
    { new: true, runValidators: true }
  );
  if (!job) return res.status(404).json({ message: 'Application not found.' });
  return res.json({ job });
});

export const deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!job) return res.status(404).json({ message: 'Application not found.' });
  return res.status(204).end();
});
