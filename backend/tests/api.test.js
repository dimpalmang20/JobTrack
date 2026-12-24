import { afterAll, beforeAll, beforeEach, describe, expect, it, jest } from '@jest/globals';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import app from '../app.js';
import Job from '../models/Job.js';
import User from '../models/User.js';

let mongo;
let token;
let otherToken;
jest.setTimeout(120000);

async function register(name, email) {
  const response = await request(app).post('/api/auth/register').send({ name, email, password: 'secure-pass-123' });
  return response;
}

async function addJob(authToken, values = {}) {
  return request(app).post('/api/jobs').set('Authorization', `Bearer ${authToken}`).send({
    companyName: 'Northstar Studio',
    jobTitle: 'Product Designer',
    employmentType: 'Internship',
    workMode: 'Remote',
    applicationDate: '2026-03-01',
    status: 'Applied',
    ...values
  });
}

beforeAll(async () => {
  process.env.JWT_SECRET = 'test-secret-with-more-than-thirty-two-characters';
  process.env.CLIENT_URL = 'http://localhost:5173';
  mongo = await MongoMemoryServer.create({ binary: { version: '7.0.14' } });
  await mongoose.connect(mongo.getUri());
});

beforeEach(async () => {
  await Promise.all([User.deleteMany({}), Job.deleteMany({})]);
  const [first, second] = await Promise.all([register('Alex Morgan', 'alex@example.com'), register('Sam Lee', 'sam@example.com')]);
  token = first.body.token;
  otherToken = second.body.token;
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});

describe('authentication', () => {
  it('registers with a password hash and rejects duplicate accounts', async () => {
    const user = await User.findOne({ email: 'alex@example.com' }).select('+password');
    expect(user.password).not.toBe('secure-pass-123');
    const duplicate = await register('Alex', 'alex@example.com');
    expect(duplicate.status).toBe(409);
  });

  it('logs in and rejects invalid credentials and malformed input', async () => {
    const login = await request(app).post('/api/auth/login').send({ email: 'alex@example.com', password: 'secure-pass-123' });
    expect(login.status).toBe(200);
    const invalid = await request(app).post('/api/auth/login').send({ email: 'alex@example.com', password: 'wrong-password' });
    expect(invalid.status).toBe(401);
    const malformed = await request(app).post('/api/auth/register').send({ name: '', email: 'bad', password: 'short' });
    expect(malformed.status).toBe(400);
  });

  it('changes the password securely and revokes existing sessions', async () => {
    const changed = await request(app).patch('/api/users/change-password')
      .set('Authorization', `Bearer ${token}`)
      .send({ currentPassword: 'secure-pass-123', newPassword: 'new-secure-pass-456' });
    expect(changed.status).toBe(200);
    expect((await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`)).status).toBe(401);
    expect((await request(app).post('/api/auth/login').send({ email: 'alex@example.com', password: 'new-secure-pass-456' })).status).toBe(200);
  });
});

describe('job applications', () => {
  it('creates, searches, filters, updates, changes status, and deletes owned records', async () => {
    const created = await addJob(token);
    expect(created.status).toBe(201);
    const id = created.body.job._id;

    const found = await request(app).get('/api/jobs?search=northstar&status=Applied')
      .set('Authorization', `Bearer ${token}`);
    expect(found.body.pagination.total).toBe(1);
    expect(found.body.jobs[0].companyName).toBe('Northstar Studio');

    const updated = await request(app).put(`/api/jobs/${id}`).set('Authorization', `Bearer ${token}`)
      .send({
        ...created.body.job,
        jobTitle: 'Senior Product Designer',
        userId: (await User.findOne({ email: 'sam@example.com' }))._id
      });
    expect(updated.status).toBe(200);
    expect(updated.body.job.jobTitle).toBe('Senior Product Designer');

    const status = await request(app).patch(`/api/jobs/${id}/status`).set('Authorization', `Bearer ${token}`)
      .send({ status: 'Interview' });
    expect(status.body.job.status).toBe('Interview');

    const deleted = await request(app).delete(`/api/jobs/${id}`).set('Authorization', `Bearer ${token}`);
    expect(deleted.status).toBe(204);
    expect(await Job.countDocuments({ userId: (await User.findOne({ email: 'alex@example.com' }))._id })).toBe(0);
  });

  it('enforces authentication, input validation, and user data isolation', async () => {
    expect((await request(app).get('/api/jobs')).status).toBe(401);
    const invalid = await addJob(token, { companyName: '', status: 'Unknown' });
    expect(invalid.status).toBe(400);
    const created = await addJob(token);
    const id = created.body.job._id;
    expect((await request(app).get(`/api/jobs/${id}`).set('Authorization', `Bearer ${otherToken}`)).status).toBe(404);
    expect((await request(app).delete(`/api/jobs/${id}`).set('Authorization', `Bearer ${otherToken}`)).status).toBe(404);
    expect((await request(app).get('/api/dashboard/stats').set('Authorization', `Bearer ${otherToken}`)).body.total).toBe(0);
  });

  it('returns dashboard and analytics derived from stored applications', async () => {
    await addJob(token, { status: 'Interview' });
    await addJob(token, { companyName: 'Brightside', status: 'Offer', employmentType: 'Full-time' });
    const stats = await request(app).get('/api/dashboard/stats').set('Authorization', `Bearer ${token}`);
    expect(stats.body.total).toBe(2);
    expect(stats.body.byStatus.Interview).toBe(1);
    const analytics = await request(app).get('/api/dashboard/analytics').set('Authorization', `Bearer ${token}`);
    expect(analytics.body.total).toBe(2);
    expect(analytics.body.offerConversionRate).toBe(50);
  });
});

it('returns a useful not-found response', async () => {
  const response = await request(app).get('/api/no-such-route');
  expect(response.status).toBe(404);
  expect(response.body.message).toMatch(/Route not found/);
});
