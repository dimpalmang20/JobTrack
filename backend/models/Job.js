import mongoose from 'mongoose';

export const JOB_STATUSES = ['Wishlist', 'Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'];
export const EMPLOYMENT_TYPES = ['Internship', 'Full-time', 'Part-time', 'Contract'];
export const WORK_MODES = ['Remote', 'Hybrid', 'On-site'];

const jobSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    companyName: { type: String, required: true, trim: true, maxlength: 120 },
    jobTitle: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 10000, default: '' },
    location: { type: String, trim: true, maxlength: 120, default: '' },
    employmentType: { type: String, enum: EMPLOYMENT_TYPES, default: 'Full-time' },
    workMode: { type: String, enum: WORK_MODES, default: 'Hybrid' },
    salary: { type: String, trim: true, maxlength: 100, default: '' },
    applicationDate: { type: Date, required: true, default: Date.now },
    source: { type: String, trim: true, maxlength: 120, default: '' },
    status: { type: String, enum: JOB_STATUSES, default: 'Applied' },
    interviewDate: { type: Date, default: null },
    jobUrl: { type: String, trim: true, maxlength: 2048, default: '' },
    notes: { type: String, trim: true, maxlength: 5000, default: '' }
  },
  { timestamps: true }
);

jobSchema.index({ userId: 1, applicationDate: -1 });
jobSchema.index({ userId: 1, status: 1 });
jobSchema.index({ userId: 1, interviewDate: 1 });

export default mongoose.model('Job', jobSchema);
