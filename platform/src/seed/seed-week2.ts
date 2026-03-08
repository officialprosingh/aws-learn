/**
 * Seeds Week 2 assignment.
 * Run: npx tsx src/seed/seed-week2.ts
 */

import { Amplify } from 'aws-amplify';
import { signIn } from 'aws-amplify/auth';
import { generateClient } from 'aws-amplify/data';
import outputs from '../../amplify_outputs.json';
import { week2Assignment } from './week2';
import type { Schema } from '../../amplify/data/resource';

Amplify.configure(outputs);
const client = generateClient<Schema>();

async function seed() {
  console.log('Signing in...');
  await signIn({ username: 'ks702622@ohio.edu', password: 'LearnAWS#2025!' });
  console.log('Signed in.');

  const existing = await client.models.Assignment.list({
    filter: { weekNumber: { eq: 2 } },
  });
  if ((existing.data?.length ?? 0) > 0) {
    console.log('Week 2 already exists, skipping.');
    return;
  }

  const result = await client.models.Assignment.create({
    weekNumber: week2Assignment.weekNumber,
    title: week2Assignment.title,
    description: week2Assignment.description,
    dueDate: week2Assignment.dueDate,
    totalPoints: week2Assignment.totalPoints,
    questions: JSON.stringify(week2Assignment.questions),
  });

  if (result.errors) {
    console.error('Error:', result.errors);
  } else {
    console.log('✅ Week 2 assignment created:', result.data?.id);
  }
}

seed().catch(console.error);
