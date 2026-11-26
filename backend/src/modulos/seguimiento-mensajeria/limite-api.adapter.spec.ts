import { afterEach, describe, expect, it, vi } from 'vitest';
import { ChannelSetting } from './entidades/channel-setting.entity';
import { LimiteApiAdapter } from './limite-api.adapter';

describe('LimiteApiAdapter', () => {
  const setting = {
    apiUrl: 'https://apiqr.limiteflix.com/api/v1/messages/send',
    timeoutMs: 10_000,
  } as ChannelSetting;

  afterEach(() => vi.restoreAllMocks());

  it('envía el formato esperado y conserva una respuesta sanitizada', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify({
      data: { messageId: 'mensaje-123', token: 'no-debe-guardarse', access_token: 'tampoco', apiKey: 'ni-esto' },
    }), { status: 200, headers: { 'content-type': 'application/json' } }));

    const result = await new LimiteApiAdapter().send(setting, '59170000000', 'Mensaje de prueba', 'token-secreto');

    expect(fetchMock).toHaveBeenCalledWith(setting.apiUrl, expect.objectContaining({
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: 'Bearer token-secreto',
      },
      body: JSON.stringify({ number: '59170000000', body: 'Mensaje de prueba' }),
    }));
    expect(result).toMatchObject({ ok: true, status: 200, messageId: 'mensaje-123', error: null });
    expect(result.response).toEqual({ data: { messageId: 'mensaje-123' } });
  });

  it('devuelve un diagnóstico recuperable cuando no existe conexión', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('ECONNREFUSED'));

    const result = await new LimiteApiAdapter().send(setting, '59170000000', 'Mensaje de prueba', 'token-secreto');

    expect(result).toEqual({
      ok: false,
      recoverable: true,
      status: null,
      messageId: null,
      response: { message: 'No fue posible contactar la API de Mensajes' },
      error: 'No fue posible contactar la API de Mensajes',
    });
  });

  it('reconoce el identificador providerMessageId devuelto por LimiteAPI', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify({
      ok: true,
      status: 'sent',
      providerMessageId: '3EB0ABC123',
    }), { status: 200 }));

    const result = await new LimiteApiAdapter().send(setting, '59170000000', 'Mensaje', 'token-secreto');

    expect(result.messageId).toBe('3EB0ABC123');
  });

  it.each([{ status: 'SUCCESS' }, { status: ' success ' }, { data: { status: 'SUCCESS' } }])(
    'acepta la confirmación explícita sin inventar un identificador: %j', async body => {
      vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify(body), { status: 200 }));
      const result = await new LimiteApiAdapter().send(setting, '59170000000', 'Simulado', 'token');
      expect(result).toMatchObject({ ok: true, messageId: null, status: 200, error: null, recoverable: false });
      expect(result.response).toEqual(body);
    });

  it('conserva el error HTTP aunque el cuerpo contenga SUCCESS', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify({ status: 'SUCCESS' }), { status: 401 }));
    expect(await new LimiteApiAdapter().send(setting, '59170000000', 'Simulado', 'token'))
      .toMatchObject({ ok: false, status: 401, error: 'La API de Mensajes respondió HTTP 401' });
  });

  it.each([
    { status: 'SUCCESS', ok: false },
    { status: 'SUCCESS', error: 'Rechazo explícito' },
    { status: 'SUCCESS', data: { success: false } },
    { status: 'FAILED' },
    { status: 'PENDING' },
    { ok: false, providerMessageId: 'rejected' },
    { success: false },
    { data: { status: 'failed', messageId: 'rejected' } },
    { ok: true },
    { ok: true, providerMessageId: '' },
    null,
  ])('no marca como enviado un HTTP 200 sin aceptación verificable: %j', async (body) => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify(body), { status: 200 }));
    const result = await new LimiteApiAdapter().send(setting, '59170000000', 'Simulado', 'token');
    expect(result.ok).toBe(false);
    expect(result.recoverable).toBe(false);
    expect(result.error).toBeTruthy();
  });

  it.each([408, 429, 500, 503])('reintenta el HTTP temporal %s', async status => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}', { status }));
    expect(await new LimiteApiAdapter().send(setting, '59170000000', 'Simulado', 'token'))
      .toMatchObject({ ok: false, recoverable: true, status });
  });
});
