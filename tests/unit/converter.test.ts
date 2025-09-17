import { normalizeThreatDragon } from '../../src/lib/threatDragonConverter';

// Mock v2.2 format
const mockV22Model = {
  meta: { version: '2.2.0' },
  elements: {
    processes: [
      { id: 'p1', name: 'Process 1', position: { x: 100, y: 100 } }
    ],
    datastores: [
      { id: 'd1', name: 'Datastore 1', position: { x: 200, y: 300 } }
    ],
    externals: [
      { id: 'e1', name: 'External 1', position: { x: 50, y: 300 } }
    ]
  },
  links: [
    { id: 'l1', from: 'e1', to: 'p1', name: 'HTTPS Data Flow' },
    { id: 'l2', from: 'p1', to: 'd1', name: 'SQL' }
  ]
};

// Mock v2.5 format
const mockV25Model = {
  meta: { version: '2.5.1' },
  diagram: {
    nodes: [
      { id: 'n1', type: 'process', label: 'Process 1', position: { x: 100, y: 100 } }
    ],
    edges: [
      { id: 'e1', source: 'n1', target: 'n2', label: 'HTTPS Data Flow' }
    ]
  }
};

describe('normalizeThreatDragon', () => {
  test('converts v2.2 format correctly', () => {
    const result = normalizeThreatDragon(mockV22Model);
    
    expect(result.nodes).toHaveLength(3);
    expect(result.edges).toHaveLength(2);
    expect(result.meta?.sourceVersion).toBe('2.2');
    
    const processNode = result.nodes.find(n => n.type === 'process');
    expect(processNode?.label).toBe('Process 1');
    expect(processNode?.position).toEqual({ x: 100, y: 100 });
  });

  test('converts v2.5 format correctly', () => {
    const result = normalizeThreatDragon(mockV25Model);
    
    expect(result.nodes).toHaveLength(1);
    expect(result.edges).toHaveLength(1);
    expect(result.meta?.sourceVersion).toBe('2.5');
  });

  test('handles unknown format with best effort', () => {
    const unknownFormat = {
      nodes: [{ id: 'n1', name: 'Test Node' }],
      edges: [{ id: 'e1', source: 'n1', target: 'n2' }]
    };
    
    const result = normalizeThreatDragon(unknownFormat);
    expect(result.nodes).toHaveLength(1);
    expect(result.meta?.sourceVersion).toBe('unknown');
  });

  test('handles malformed input gracefully', () => {
    const result = normalizeThreatDragon({});
    expect(result.nodes).toEqual([]);
    expect(result.edges).toEqual([]);
  });
});