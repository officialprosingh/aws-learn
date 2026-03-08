/**
 * Submits Week 1 answers for both students based on their Word doc responses.
 * Run: npx tsx src/seed/submit-week1.ts
 */

import { Amplify } from 'aws-amplify';
import { signIn, signOut } from 'aws-amplify/auth';
import { generateClient } from 'aws-amplify/data';
import outputs from '../../amplify_outputs.json';
import type { Schema } from '../../amplify/data/resource';

Amplify.configure(outputs);

const ASSIGNMENT_ID = '84f192f1-84e7-4c7f-a473-daf08ca94b5c';

// ─── Kulwinder's answers from Week 1 AWS Check-In (1) (1).docx ───────────────
const kulwinderAnswers = {
  q1:           'Yes',
  q1_screenshot: '',
  q2:           'Yes',
  q2_screenshot: '',
  q3:           'Yes',
  q3a:          'kulwinder-admin',
  q3_screenshot: '',
  q4:           'Yes',
  q4_screenshot: '',
  q5:           'Yes',
  q5_screenshot: '',
  q6:           'Yes',
  q6_screenshot: '',
  q7:           'Yes',
  q7a:          '$5',
  q7_screenshot: '',
  q8:           'us-east-1',
  q9:           true,
  q9_screenshot: '',
  q10a:         'Basically AWS give server/storage on rent in form of cloud service',
  q10b:         'Root user has all the permissions but for the IAM user we can give specific permissions.',
  q10c:         'run and operate aws from your terminal so that we don\'t have to use it on brower again and again.',
  q10d:         'to make sure that we stay in budget',
  q11:          'Yes',
  q11a:         'I was not able to log in my IAM user, to solve that I deleted and recreate the IAM user',
  q12:          '3',
};

// ─── Sachin's answers from Week 1 AWS Check-In (1) (2).docx ──────────────────
const sachinAnswers = {
  q1:           'Yes',
  q1_screenshot: '',
  q2:           'Yes',
  q2_screenshot: '',
  q3:           'Yes',
  q3a:          'Sachinfarroda-admin',
  q3_screenshot: '',
  q4:           'Yes',
  q4_screenshot: '',
  q5:           'Yes',
  q5_screenshot: '',
  q6:           'Yes',
  q6_screenshot: '',
  q7:           'Yes',
  q7a:          '$5',
  q7_screenshot: '',
  q8:           'us-east-1',
  q9:           true,
  q9_screenshot: '',
  q10a:         "it gives online servers, storage on rent. it's kind of our Athens storage giving others to use there location to store and run data so others don't need to own any place to store.",
  q10b:         'IAM has limited perms but root has access to each and everything in aws',
  q10c:         'so we can use aws services without the web console too',
  q10d:         'to get to know when its charges more or know how much we are utilizing it',
  q11:          'No',
  q11a:         'No, but as it was for the first time so took quite a time to figure things out as there are lot of customizations available',
  q12:          '3.5',
};

async function submitFor(
  email: string,
  password: string,
  answers: Record<string, string | boolean>,
  name: string,
) {
  console.log(`\n── ${name} (${email}) ──`);

  await signIn({ username: email, password });
  console.log('  Signed in');

  const client = generateClient<Schema>();

  // Check for existing submission
  const existing = await client.models.Submission.list();
  const alreadyDone = existing.data?.find((s) => s.assignmentId === ASSIGNMENT_ID);
  if (alreadyDone) {
    console.log(`  Already submitted (id: ${alreadyDone.id}), updating...`);
    await client.models.Submission.update({
      id: alreadyDone.id,
      answers: JSON.stringify(answers),
      status: 'submitted',
      submittedAt: new Date().toISOString(),
    });
    console.log('  Updated.');
  } else {
    const result = await client.models.Submission.create({
      assignmentId: ASSIGNMENT_ID,
      studentId: email,
      status: 'submitted',
      answers: JSON.stringify(answers),
      submittedAt: new Date().toISOString(),
    });
    if (result.errors) {
      console.error('  Error:', result.errors);
    } else {
      console.log(`  Submission created: ${result.data?.id}`);
    }
  }

  await signOut();
  console.log('  Signed out');
}

async function main() {
  await submitFor(
    'ks702622@ohio.edu',
    'LearnAWS#2025!',
    kulwinderAnswers,
    'Kulwinder',
  );

  await submitFor(
    'kf031521@ohio.edu',
    'LearnAWS#2025!',
    sachinAnswers,
    'Sachin',
  );

  console.log('\n✅ Both submissions done.');
}

main().catch(console.error);
