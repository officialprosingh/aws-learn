/**
 * Seed script — inserts Week 1 assignment into DynamoDB via Amplify.
 *
 * Prerequisites:
 *   1. Run `npx ampx sandbox --once` (generates amplify_outputs.json)
 *   2. Create user: aws cognito-idp admin-create-user ...
 *   3. Run: npx tsx src/seed/seed.ts
 */

import { Amplify } from 'aws-amplify';
import { signIn } from 'aws-amplify/auth';
import { generateClient } from 'aws-amplify/data';
import outputs from '../../amplify_outputs.json';
import { week1Assignment } from './week1';
import type { Schema } from '../../amplify/data/resource';

Amplify.configure(outputs);
const client = generateClient<Schema>();

// Seeder credentials — one of the student accounts (already created via CLI)
const SEED_EMAIL = 'ks702622@ohio.edu';
const SEED_PASSWORD = 'LearnAWS#2025!';

async function seed() {
  console.log('Signing in as seeder...');
  await signIn({ username: SEED_EMAIL, password: SEED_PASSWORD });
  console.log('Signed in.');

  // Check if Week 1 already exists
  const existing = await client.models.Assignment.list({
    filter: { weekNumber: { eq: 1 } },
  });

  if ((existing.data?.length ?? 0) > 0) {
    console.log('Week 1 already seeded, skipping.');
    return;
  }

  console.log('Creating Week 1 assignment...');
  const result = await client.models.Assignment.create({
    weekNumber: week1Assignment.weekNumber,
    title: week1Assignment.title,
    description: week1Assignment.description,
    dueDate: week1Assignment.dueDate,
    totalPoints: week1Assignment.totalPoints,
    questions: JSON.stringify(week1Assignment.questions),
  });

  if (result.errors) {
    console.error('Error:', result.errors);
  } else {
    console.log('✅ Week 1 assignment created:', result.data?.id);
  }
}

seed().catch(console.error);
