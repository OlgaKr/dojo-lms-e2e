export type UserRegistrationData = {
  name: string;
  email: string;
  password: string;
};

export type UserRole = 'STUDENT' | 'ADMIN';

export type User = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
};

export type AuthResponse = {
  user: User;
};

export type UserLoginData = {
  email: string;
  password: string;
};
