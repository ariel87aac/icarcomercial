export function providerMessageId(response: Record<string, unknown>): string | null {
  for (const key of ['id', 'messageId', 'message_id', 'providerMessageId']) {
    const value = response[key];
    if (typeof value === 'string' && value.trim() && value.length <= 160) return value;
  }
  const data = response['data'];
  return data && typeof data === 'object' && !Array.isArray(data)
    ? providerMessageId(data as Record<string, unknown>) : null;
}

export function providerRejected(response: Record<string, unknown>): boolean {
  if (response['ok'] === false || response['success'] === false || response['error']) return true;
  if (typeof response['status'] === 'string' && /^(failed|error|rejected)$/i.test(response['status'])) return true;
  const data = response['data'];
  return Boolean(data && typeof data === 'object' && !Array.isArray(data)
    && providerRejected(data as Record<string, unknown>));
}

/** La API también confirma el envío con { status: 'SUCCESS' }, sin identificador. */
export function providerAccepted(response: Record<string, unknown>): boolean {
  if (typeof response['status'] === 'string' && response['status'].trim().toUpperCase() === 'SUCCESS') return true;
  const data = response['data'];
  return Boolean(data && typeof data === 'object' && !Array.isArray(data)
    && providerAccepted(data as Record<string, unknown>));
}
