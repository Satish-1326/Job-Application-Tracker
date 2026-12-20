import test from 'node:test';
import assert from 'node:assert/strict';

// Keep validation rules independently testable without requiring a live MongoDB.
const statuses = ['Applied', 'Interview', 'Offer', 'Rejected'];
function validate(body) {
  const errors = [];
  if (typeof body.company !== 'string' || !body.company.trim()) errors.push('Company is required');
  if (typeof body.role !== 'string' || !body.role.trim()) errors.push('Job title is required');
  if (!body.appliedDate || Number.isNaN(Date.parse(body.appliedDate))) errors.push('A valid applied date is required');
  if (body.status && !statuses.includes(body.status)) errors.push('Invalid application status');
  if (body.jobUrl && !/^https?:\/\//i.test(body.jobUrl)) errors.push('Job URL must start with http:// or https://');
  return errors;
}
test('accepts a valid application', () => {
  assert.deepEqual(validate({company:'Acme',role:'Developer',appliedDate:'2026-12-18',status:'Applied'}), []);
});
test('rejects missing required fields', () => {
  assert.deepEqual(validate({}), ['Company is required','Job title is required','A valid applied date is required']);
});
test('rejects invalid status and URL', () => {
  const errors = validate({company:'A',role:'B',appliedDate:'2026-12-18',status:'Unknown',jobUrl:'bad-url'});
  assert.equal(errors.length, 2);
});
