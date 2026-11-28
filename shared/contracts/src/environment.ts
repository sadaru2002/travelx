/** Allow convenient local development, but never boot with known demo secrets in production. */
export function configuredSecret(name: 'JWT_SECRET' | 'SERVICE_KEY', developmentFallback: string): string {
  const value = process.env[name]?.trim();
  if (process.env.NODE_ENV === 'production' && (!value || value === developmentFallback || value.includes('super_secret_'))) {
    throw new Error(`${name} must be set to a private, non-demo value in production`);
  }
  return value || developmentFallback;
}

export function configuredMongoUri(defaultUri: string): string {
  const uri = process.env.MONGO_URI?.trim();
  if (process.env.NODE_ENV === 'production' && (!uri || uri.includes('<username>'))) {
    throw new Error('MONGO_URI must point to a real transaction-capable MongoDB deployment');
  }
  return uri || defaultUri;
}
