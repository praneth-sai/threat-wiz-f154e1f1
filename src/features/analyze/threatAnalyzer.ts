import { DiagramNode, DiagramEdge, ThreatSuggestion, StrideCategory } from '@/types/threat-model';

export const STRIDE_CATEGORIES: StrideCategory[] = [
  'Spoofing',
  'Tampering', 
  'Repudiation',
  'Information Disclosure',
  'Denial of Service',
  'Elevation of Privilege'
];

export interface ThreatAnalysisResult {
  threats: ThreatSuggestion[];
  nodeThreats: Record<string, ThreatSuggestion[]>;
  edgeThreats: Record<string, ThreatSuggestion[]>;
}

export function analyzeModel(nodes: DiagramNode[], edges: DiagramEdge[]): ThreatAnalysisResult {
  const threats: ThreatSuggestion[] = [];
  const nodeThreats: Record<string, ThreatSuggestion[]> = {};
  const edgeThreats: Record<string, ThreatSuggestion[]> = {};

  // Analyze nodes
  nodes.forEach(node => {
    const nodeSpecificThreats = analyzeNode(node);
    nodeThreats[node.id] = nodeSpecificThreats;
    threats.push(...nodeSpecificThreats);
  });

  // Analyze edges
  edges.forEach(edge => {
    const edgeSpecificThreats = analyzeEdge(edge, nodes);
    edgeThreats[edge.id] = edgeSpecificThreats;
    threats.push(...edgeSpecificThreats);
  });

  return { threats, nodeThreats, edgeThreats };
}

function analyzeNode(node: DiagramNode): ThreatSuggestion[] {
  const threats: ThreatSuggestion[] = [];
  const baseId = `threat-${node.id}`;

  switch (node.type) {
    case 'process':
      threats.push({
        id: `${baseId}-tampering`,
        title: 'Input Validation Bypass',
        description: 'Process may accept malicious input without proper validation',
        stride: 'Tampering',
        severity: 'Medium',
        affectedNodes: [node.id],
        mitigations: [
          'Implement input validation and sanitization',
          'Use parameterized queries',
          'Apply principle of least privilege'
        ]
      });

      threats.push({
        id: `${baseId}-spoofing`,
        title: 'Identity Spoofing',
        description: 'Process may not properly authenticate incoming requests',
        stride: 'Spoofing',
        severity: 'High',
        affectedNodes: [node.id],
        mitigations: [
          'Implement strong authentication mechanisms',
          'Use digital certificates',
          'Apply multi-factor authentication'
        ]
      });
      break;

    case 'datastore':
      if (!node.data.description?.includes('encrypted')) {
        threats.push({
          id: `${baseId}-disclosure`,
          title: 'Data at Rest Exposure',
          description: 'Sensitive data stored without encryption',
          stride: 'Information Disclosure',
          severity: 'High',
          affectedNodes: [node.id],
          mitigations: [
            'Implement encryption at rest',
            'Use database-level encryption',
            'Apply access controls and audit logging'
          ]
        });
      }

      threats.push({
        id: `${baseId}-tampering-data`,
        title: 'Unauthorized Data Modification',
        description: 'Data store may be subject to unauthorized modifications',
        stride: 'Tampering',
        severity: 'Medium',
        affectedNodes: [node.id],
        mitigations: [
          'Implement database access controls',
          'Use database audit trails',
          'Apply data integrity checks'
        ]
      });
      break;

    case 'external':
      threats.push({
        id: `${baseId}-spoofing-external`,
        title: 'External Entity Impersonation',
        description: 'Malicious actors may impersonate legitimate external entities',
        stride: 'Spoofing',
        severity: 'Medium',
        affectedNodes: [node.id],
        mitigations: [
          'Implement strong authentication',
          'Use digital certificates',
          'Apply network-level security controls'
        ]
      });
      break;
  }

  return threats;
}

function analyzeEdge(edge: DiagramEdge, nodes: DiagramNode[]): ThreatSuggestion[] {
  const threats: ThreatSuggestion[] = [];
  const baseId = `threat-${edge.id}`;

  if (!edge.data?.encrypted) {
    threats.push({
      id: `${baseId}-disclosure`,
      title: 'Unencrypted Data Flow',
      description: 'Data transmitted without encryption may be intercepted',
      stride: 'Information Disclosure',
      severity: 'High',
      affectedNodes: [edge.source, edge.target],
      mitigations: [
        'Implement TLS/SSL encryption',
        'Use VPN for sensitive communications',
        'Apply end-to-end encryption'
      ]
    });
  }

  if (edge.data?.protocol === 'HTTP') {
    threats.push({
      id: `${baseId}-tampering`,
      title: 'Man-in-the-Middle Attack',
      description: 'HTTP communications may be intercepted and modified',
      stride: 'Tampering',
      severity: 'Medium',
      affectedNodes: [edge.source, edge.target],
      mitigations: [
        'Upgrade to HTTPS',
        'Implement certificate pinning',
        'Use secure communication protocols'
      ]
    });
  }

  return threats;
}

export function calculateRiskScore(threat: ThreatSuggestion): number {
  const severityScores = {
    'Low': 1,
    'Medium': 2, 
    'High': 3,
    'Critical': 4
  };

  const baseScore = severityScores[threat.severity] || 1;
  const nodeCount = threat.affectedNodes.length;
  
  // Adjust score based on number of affected components
  return Math.min(10, baseScore * 2 + (nodeCount > 1 ? 1 : 0));
}