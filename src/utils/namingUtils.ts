// Deterministic per-type naming: smallest unused integer
export type ComponentType = 'process' | 'datastore' | 'external' | 'trust-boundary';

export function nextDefaultName(existingNames: string[], type: ComponentType): string {
  const prefix = type === 'process' ? 'Process' :
                 type === 'datastore' ? 'Datastore' :
                 type === 'external' ? 'External' : 'Trust Boundary';
  
  const regex = new RegExp(`^${escapeRegExp(prefix)}\\s*(\\d+)$`, 'i');

  const used = new Set<number>();
  for (const name of existingNames) {
    const match = name.match(regex);
    if (match && match[1]) {
      used.add(Number(match[1]));
    }
  }
  
  for (let i = 1; i < 10000; i++) {
    if (!used.has(i)) {
      return `${prefix} ${i}`;
    }
  }
  
  return `${prefix} ${Date.now()}`;
}

function escapeRegExp(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}