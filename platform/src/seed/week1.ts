/**
 * Week 1 seed data — matches the actual assignment questions from the Word docs.
 * Run this once via the admin seed script after your Amplify sandbox is live.
 *
 * Usage (from platform/):
 *   npx tsx src/seed/seed.ts
 */

import type { Question } from '../types';

export const week1Assignment = {
  weekNumber: 1,
  title: 'AWS Account Setup & Basics',
  description:
    'Complete your AWS account setup, configure the CLI, and explore the core services.',
  dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  totalPoints: 100,
  questions: [
    {
      id: 'q1',
      type: 'yesno',
      label: 'Did you create your AWS Free Tier account?',
      required: true,
    },
    {
      id: 'q1_screenshot',
      type: 'screenshot',
      label: 'Paste a screenshot of your AWS Console home page (after login)',
      required: false,
    },
    {
      id: 'q2',
      type: 'yesno',
      label: 'Did you enable MFA on the root account?',
      required: true,
    },
    {
      id: 'q2_screenshot',
      type: 'screenshot',
      label: 'Paste a screenshot showing MFA enabled (blur sensitive info)',
      required: false,
    },
    {
      id: 'q3',
      type: 'yesno',
      label: 'Did you create an IAM user for daily use?',
      required: true,
    },
    {
      id: 'q3a',
      type: 'text',
      label: 'What is your IAM username?',
      required: true,
    },
    {
      id: 'q3_screenshot',
      type: 'screenshot',
      label: 'Paste a screenshot of the IAM Users page showing your IAM user',
      required: false,
    },
    {
      id: 'q4',
      type: 'yesno',
      label: 'Did you log in using the IAM user (not root)?',
      required: true,
    },
    {
      id: 'q4_screenshot',
      type: 'screenshot',
      label: 'Paste a screenshot of the console showing IAM user logged in (top-right menu)',
      required: false,
    },
    {
      id: 'q5',
      type: 'yesno',
      label: 'Did you install AWS CLI on your laptop?',
      required: true,
    },
    {
      id: 'q5_screenshot',
      type: 'screenshot',
      label: 'Paste a screenshot of your terminal running: aws --version',
      required: false,
    },
    {
      id: 'q6',
      type: 'yesno',
      label: 'Did you run AWS CLI successfully? (aws sts get-caller-identity)',
      required: true,
    },
    {
      id: 'q6_screenshot',
      type: 'screenshot',
      label: 'Paste a screenshot of the terminal output',
      required: false,
    },
    {
      id: 'q7',
      type: 'yesno',
      label: 'Did you create a budget / billing alert?',
      required: true,
    },
    {
      id: 'q7a',
      type: 'text',
      label: 'What budget amount did you set? (e.g. $5)',
      required: true,
    },
    {
      id: 'q7_screenshot',
      type: 'screenshot',
      label: 'Paste a screenshot of the budget/alert page',
      required: false,
    },
    {
      id: 'q8',
      type: 'text',
      label: 'Which AWS Region did you select/use?',
      required: true,
    },
    {
      id: 'q9',
      type: 'checkbox',
      label: 'Services explored: EC2, S3, IAM, Billing/Budgets (check if done)',
      required: false,
    },
    {
      id: 'q9_screenshot',
      type: 'screenshot',
      label: 'Paste one screenshot showing the AWS search bar (e.g. searching "S3")',
      required: false,
    },
    {
      id: 'q10a',
      type: 'text',
      label: 'Q1: In simple words, what is AWS?',
      required: true,
    },
    {
      id: 'q10b',
      type: 'text',
      label: 'Q2: What is the difference between a Root account and an IAM user?',
      required: true,
    },
    {
      id: 'q10c',
      type: 'text',
      label: 'Q3: What is AWS CLI used for?',
      required: true,
    },
    {
      id: 'q10d',
      type: 'text',
      label: 'Q4: Why should we set a billing alert?',
      required: true,
    },
    {
      id: 'q11',
      type: 'yesno',
      label: 'Did you face any problems during signup/setup?',
      required: true,
    },
    {
      id: 'q11a',
      type: 'text',
      label: 'If yes, describe the issue and how you solved it',
      required: false,
    },
    {
      id: 'q12',
      type: 'text',
      label: 'Week 1 Feeling Check — How confident do you feel after Week 1? (1–5)',
      required: true,
    },
  ] satisfies Question[],
};
