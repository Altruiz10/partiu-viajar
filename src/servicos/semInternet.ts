/** Mesmo nome usado em vite.config.ts. */
const CACHE_DE_FOTOS = 'fotos'

/**
 * Guarda as fotos do roteiro que vêm com o app, para a viagem abrir completa sem internet (FR-038). As que apareceram antes
 * de o guardador de arquivos estar pronto, na primeira visita, não entrariam sozinhas. Falhar aqui não atrapalha nada.
 */
export async function guardarFotos(enderecos: string[]): Promise<void> {
  if (!('serviceWorker' in navigator) || !('caches' in window)) return
  try {
    await navigator.serviceWorker.ready
    const cache = await caches.open(CACHE_DE_FOTOS)
    for (const url of enderecos) if (!(await caches.match(url))) await cache.add(url)
  } catch {
    // Sem espaço ou sem rede: o cartão ilustrado aparece no lugar.
  }
}
