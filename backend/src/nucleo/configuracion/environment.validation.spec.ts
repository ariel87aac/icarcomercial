import { describe, expect, it } from 'vitest';
import { validateEnvironment } from './environment.validation';

const base = {
  DATABASE_HOST: 'database', DATABASE_NAME: 'icar_comercial', DATABASE_USER: 'icar_app',
  DATABASE_PASSWORD: 'database-secret', JWT_SECRET: 'a-secure-jwt-secret-with-more-than-32-characters',
};

describe('validateEnvironment', () => {
  it('permite producción sin mantener la contraseña de bootstrap en el proceso de API', () => {
    expect(() => validateEnvironment({ ...base, NODE_ENV: 'production' })).not.toThrow();
  });

  it('mantiene INITIAL_ADMIN_PASSWORD obligatoria fuera de producción', () => {
    expect(() => validateEnvironment({ ...base, NODE_ENV: 'development' })).toThrow(/INITIAL_ADMIN_PASSWORD/);
    expect(() => validateEnvironment({ ...base, NODE_ENV: 'development', INITIAL_ADMIN_PASSWORD: 'dev-only' })).not.toThrow();
  });
});
