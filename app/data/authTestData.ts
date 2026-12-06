import { UserFactory } from '@factories/UserFactory';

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

export const invalidRegistrationTestCases = [
  {
    name: 'invalid email',
    credentials: {
      email: 'invalid-email',
    },
    expectedError: 'Вкажіть коректний email',
  },
  {
    name: 'short password',
    credentials: {
      password: '1234567',
    },
    expectedError: 'Пароль — щонайменше 8 символів',
  },
];
