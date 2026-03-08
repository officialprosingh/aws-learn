/**
 * Seeds Week 3 assignment.
 * Run: NODE_OPTIONS="--require ./patch-ls.cjs" npx tsx src/seed/seed-week3.ts
 */

import { Amplify } from 'aws-amplify';
import { signIn } from 'aws-amplify/auth';
import { generateClient } from 'aws-amplify/data';
import outputs from '../../amplify_outputs.json';
import { week3Assignment } from './week3';
import type { Schema } from '../../amplify/data/resource';

Amplify.configure(outputs);
const client = generateClient<Schema>();

async function seed() {
  console.log('Signing in...');
  await signIn({ username: 'ks702622@ohio.edu', password: 'LearnAWS#2025!' });
  console.log('Signed in.');

  const existing = await client.models.Assignment.list({
    filter: { weekNumber: { eq: 3 } },
  });
  if ((existing.data?.length ?? 0) > 0) {
    console.log('Week 3 already exists, skipping.');
    return;
  }

  const result = await client.models.Assignment.create({
    weekNumber: week3Assignment.weekNumber,
    title: week3Assignment.title,
    description: week3Assignment.description,
    dueDate: week3Assignment.dueDate,
    totalPoints: week3Assignment.totalPoints,
    questions: JSON.stringify(week3Assignment.questions),
  });

  if (result.errors) {
    console.error('Error:', result.errors);
  } else {
    console.log('✅ Week 3 assignment created:', result.data?.id);
  }
}

seed().catch(console.error);
