import mongoose from 'mongoose';
import { EMPLOYMENT_TYPES, PRIORITIES, SOURCES, STATUSES, WORK_TYPES } from '../constants.js';

const historySchema = new mongoose.Schema(
  {
    status: { type: String, enum: STATUSES, required: true },
    at: { type: Date, default: Date.now },
  },
  { _id: false },
);

const applicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    company: { type: String, required: true, trim: true, maxlength: 100 },
    position: { type: String, required: true, trim: true, maxlength: 120 },
    location: { type: String, trim: true, maxlength: 100, default: '' },
    workType: { type: String, enum: WORK_TYPES, default: 'onsite' },
    employmentType: { type: String, enum: EMPLOYMENT_TYPES, default: 'full-time' },
    status: { type: String, enum: STATUSES, default: 'applied' },
    priority: { type: String, enum: PRIORITIES, default: 'medium' },
    source: { type: String, enum: SOURCES, default: 'other' },
    salaryMin: { type: Number, min: 0, default: null },
    salaryMax: { type: Number, min: 0, default: null },
    currency: { type: String, trim: true, uppercase: true, maxlength: 3, default: 'USD' },
    jobUrl: { type: String, trim: true, maxlength: 500, default: '' },
    appliedAt: { type: Date, default: null },
    followUpAt: { type: Date, default: null },
    followUpNote: { type: String, trim: true, maxlength: 200, default: '' },
    contactName: { type: String, trim: true, maxlength: 80, default: '' },
    contactEmail: { type: String, trim: true, lowercase: true, maxlength: 254, default: '' },
    notes: { type: String, maxlength: 5000, default: '' },
    tags: { type: [String], default: [] },
    /** Position inside its board column; lower numbers are shown first. */
    order: { type: Number, default: 0 },
    /** Every stage the application has been in, oldest first. */
    history: { type: [historySchema], default: [] },
  },
  { timestamps: true },
);

applicationSchema.index({ user: 1, status: 1, order: 1 });
applicationSchema.index({ user: 1, followUpAt: 1 });

applicationSchema.path('salaryMax').validate(function salaryRange(value) {
  if (value == null || this.salaryMin == null) return true;
  return value >= this.salaryMin;
}, 'salaryMax must be greater than or equal to salaryMin');

// Keep the status timeline in sync no matter which code path changes the status.
applicationSchema.pre('save', function trackStatusHistory() {
  if (this.isNew || this.isModified('status')) {
    this.history.push({ status: this.status, at: new Date() });
    if (this.status === 'applied' && !this.appliedAt) this.appliedAt = new Date();
  }
});

applicationSchema.set('toJSON', {
  versionKey: false,
  transform(_doc, ret) {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.user;
    return ret;
  },
});

export const Application = mongoose.model('Application', applicationSchema);
