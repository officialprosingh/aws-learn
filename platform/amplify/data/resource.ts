import { type ClientSchema, a, defineData } from '@aws-amplify/backend';

const schema = a.schema({
  Assignment: a
    .model({
      weekNumber: a.integer().required(),
      title: a.string().required(),
      description: a.string(),
      dueDate: a.string().required(),
      totalPoints: a.integer().required(),
      questions: a.json().required(),
    })
    .authorization((allow) => [allow.authenticated()]),

  Submission: a
    .model({
      assignmentId: a.string().required(),
      studentId: a.string().required(),
      status: a.enum(['draft', 'submitted', 'graded']),
      answers: a.json().required(),
      score: a.integer(),
      feedback: a.string(),
      submittedAt: a.string(),
    })
    .authorization((allow) => [
      allow.owner(),
      allow.authenticated().to(['read', 'update']),
    ]),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: 'userPool',
  },
});
