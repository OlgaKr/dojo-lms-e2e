import { UserFactory } from '../factories/UserFactory';

export const registrationTestCases = [
  {
    name: 'exact email match',
    transformEmail: (email: string) => email,
  },
  {
    name: 'uppercase email',
    transformEmail: (email: string) => email.toUpperCase(),
  },
];

export const loginTestCases = [
  {
    name: 'invalid password',
    credentials: {
      password: 'WrongPassword123!',
    },
  },
  {
    name: 'non-existent email',
    credentials: {
      email: UserFactory.create().email,
    },
  },
];
