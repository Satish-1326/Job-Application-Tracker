import mongoose from 'mongoose';
import Application from '../models/Application.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const statuses = ['Applied', 'Interview', 'Offer', 'Rejected'];

function validatePayload(body, partial = false) {
  const errors = [];
  if (!partial || body.company !== undefined) {
    if (typeof body.company !== 'string' || !body.company.trim()) errors.push('Company is required');
  }
  if (!partial || body.role !== undefined) {
    if (typeof body.role !== 'string' || !body.role.trim()) errors.push('Job title is required');
  }
  if (!partial || body.appliedDate !== undefined) {
    if (!body.appliedDate || Number.isNaN(Date.parse(body.appliedDate))) errors.push('A valid applied date is required');
  }
  if (body.status !== undefined && !statuses.includes(body.status)) errors.push('Invalid application status');
  if (body.jobUrl && !/^https?:\/\//i.test(body.jobUrl)) errors.push('Job URL must start with http:// or https://');
  return errors;
}

export const getApplications = asyncHandler(async (req, res) => {
  const { search = '', status = '' } = req.query;
  const filter = {};
  if (status && statuses.includes(status)) filter.status = status;
  if (search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ company: regex }, { role: regex }, { location: regex }];
  }
  const applications = await Application.find(filter).sort({ appliedDate: -1, createdAt: -1 });
  res.json({ success: true, count: applications.length, data: applications });
});

export const getApplication = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success:false, message:'Invalid application ID' });
  const item = await Application.findById(req.params.id);
  if (!item) return res.status(404).json({ success:false, message:'Application not found' });
  res.json({ success:true, data:item });
});

export const createApplication = asyncHandler(async (req, res) => {
  const errors = validatePayload(req.body);
  if (errors.length) return res.status(400).json({ success:false, message:errors.join('. ') });
  const item = await Application.create(req.body);
  res.status(201).json({ success:true, data:item });
});

export const updateApplication = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success:false, message:'Invalid application ID' });
  const errors = validatePayload(req.body, true);
  if (errors.length) return res.status(400).json({ success:false, message:errors.join('. ') });
  const item = await Application.findByIdAndUpdate(req.params.id, req.body, { new:true, runValidators:true });
  if (!item) return res.status(404).json({ success:false, message:'Application not found' });
  res.json({ success:true, data:item });
});

export const deleteApplication = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success:false, message:'Invalid application ID' });
  const item = await Application.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ success:false, message:'Application not found' });
  res.json({ success:true, message:'Application deleted successfully' });
});
