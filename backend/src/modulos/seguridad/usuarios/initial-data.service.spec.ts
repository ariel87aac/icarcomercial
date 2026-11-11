import { describe, expect, it, vi } from 'vitest';
import { InitialDataService } from './initial-data.service';

describe('InitialDataService', () => {
  it('no crea cuentas automáticamente al iniciar en producción', async () => {
    const exists = vi.fn();
    const save = vi.fn();
    const userRepository = { exists, create: vi.fn(), save } as never;
    const roleRepository = { findOne: vi.fn() } as never;
    const config = { get: vi.fn().mockReturnValue('production') } as never;
    await new InitialDataService(userRepository, roleRepository, config).onApplicationBootstrap();
    expect(exists).not.toHaveBeenCalled();
    expect(save).not.toHaveBeenCalled();
  });
});
