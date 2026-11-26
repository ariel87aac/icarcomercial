/** Unifica la marca visible también en diagnósticos guardados por versiones anteriores. */
export function textoApiMensajes(value: string | null | undefined): string {
  return (value ?? '').replace(/\bLimite\s*API\b/gi, 'API de Mensajes');
}
