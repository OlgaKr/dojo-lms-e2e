export function getRequiredEnv(name: string): string {
  const value = process.env[name];

  if (value === undefined || value === '') {
    throw new Error(`${name} is not configured`);
  }

  return value;
}
