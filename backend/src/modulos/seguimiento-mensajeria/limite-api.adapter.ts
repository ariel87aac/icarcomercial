import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { sanitizeSecrets } from '../../compartido/utilidades/secret-sanitizer.util';
import { ChannelSetting } from './entidades/channel-setting.entity';
import { providerAccepted, providerMessageId, providerRejected } from './provider-response';

export interface ProviderSendResult {
  ok: boolean;
  recoverable: boolean;
  status: number | null;
  messageId: string | null;
  response: Record<string, unknown>;
  error: string | null;
}

@Injectable()
export class LimiteApiAdapter {
  async send(setting: ChannelSetting, number: string, body: string, token: string): Promise<ProviderSendResult> {
    if (!token.trim()) throw new ServiceUnavailableException('El token de la API de Mensajes no está configurado');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), setting.timeoutMs);
    try {
      const response = await fetch(setting.apiUrl, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ number, body }),
        signal: controller.signal,
      });
      const raw = await response.text();
      let parsed: unknown = {};
      try { parsed = raw ? JSON.parse(raw) : {}; } catch { parsed = { response: raw.slice(0, 500) }; }
      const sanitized = (parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? sanitizeSecrets(parsed) : {}) as Record<string, unknown>;
      const providerId = providerMessageId(sanitized);
      const rejected = providerRejected(sanitized);
      const ok = response.ok && !rejected && (providerId !== null || providerAccepted(sanitized));
      return {
        ok,
        recoverable: response.status === 408 || response.status === 429 || response.status >= 500,
        status: response.status,
        messageId: providerId,
        response: sanitized,
        error: ok ? null : !response.ok ? `La API de Mensajes respondió HTTP ${response.status}`
          : rejected ? 'La API de Mensajes rechazó el mensaje'
            : 'Respuesta sin identificador de mensaje; resultado indeterminado, revisar antes de reenviar',
      };
    } catch (error) {
      const message = error instanceof Error && error.name === 'AbortError'
        ? 'Tiempo de espera agotado al contactar la API de Mensajes'
        : 'No fue posible contactar la API de Mensajes';
      return { ok: false, recoverable: true, status: null, messageId: null, response: { message }, error: message };
    } finally {
      clearTimeout(timeout);
    }
  }

}
