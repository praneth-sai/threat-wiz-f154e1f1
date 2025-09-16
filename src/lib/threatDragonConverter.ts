import { ThreatModel, DiagramNode, DiagramEdge, ThreatSuggestion, StrideCategory } from "@/types/threat-model";
import { ThreatDragonModel, ThreatDragonDiagram, ThreatDragonElement, ThreatDragonThreat } from "@/types/threat-dragon";

export class ThreatDragonConverter {
  static toThreatModel(tdModel: ThreatDragonModel): ThreatModel {
    // Use the first diagram for now (can be extended for multiple diagrams)
    const diagram = tdModel.diagrams[0];
    if (!diagram) {
      throw new Error('No diagrams found in Threat Dragon model');
    }

    const nodes = this.convertElements(diagram.elements);
    const edges = this.convertFlows(diagram.elements);
    const threats = this.convertThreats(diagram.threats);

    return {
      id: tdModel.title.toLowerCase().replace(/\s+/g, '-'),
      name: tdModel.title,
      nodes,
      edges,
      threats,
      riskAssessments: [],
      createdAt: new Date(tdModel.created),
      updatedAt: new Date(tdModel.updated)
    };
  }

  static toThreatDragonModel(threatModel: ThreatModel): ThreatDragonModel {
    const elements = this.convertToElements(threatModel.nodes, threatModel.edges);
    const threats = this.convertToTDThreats(threatModel.threats);

    const diagram: ThreatDragonDiagram = {
      id: '1',
      title: threatModel.name,
      diagramType: 'STRIDE',
      placeholder: 'Click here to add a new element',
      thumbnail: '',
      version: '2.2.0',
      description: '',
      elements,
      threats
    };

    return {
      version: '2.2.0',
      author: 'Threat Modeling Assistant',
      created: threatModel.createdAt.toISOString(),
      updated: threatModel.updatedAt.toISOString(),
      title: threatModel.name,
      description: '',
      diagrams: [diagram],
      diagramTop: 0,
      threatTop: threats.length
    };
  }

  private static convertElements(elements: ThreatDragonElement[]): DiagramNode[] {
    return elements
      .filter(el => el.type !== 'tm.Flow')
      .map(el => ({
        id: el.id,
        type: this.mapElementType(el.type),
        position: { x: el.x, y: el.y },
        data: {
          label: el.name,
          description: el.description
        }
      }));
  }

  private static convertFlows(elements: ThreatDragonElement[]): DiagramEdge[] {
    return elements
      .filter(el => el.type === 'tm.Flow' && el.source && el.target)
      .map(el => ({
        id: el.id,
        source: el.source!,
        target: el.target!,
        data: {
          label: el.name,
          protocol: el.protocol || 'HTTPS',
          encrypted: el.protocol?.toLowerCase().includes('https') ?? true,
          inScope: true,
          description: el.description,
        }
      }));
  }

  private static convertThreats(threats: ThreatDragonThreat[]): ThreatSuggestion[] {
    return threats.map(threat => ({
      id: threat.id,
      title: threat.title,
      description: threat.description,
      stride: this.mapThreatType(threat.threatType),
      severity: threat.severity as "Low" | "Medium" | "High",
      affectedNodes: [],
      mitigations: threat.mitigation ? [threat.mitigation] : []
    }));
  }

  private static convertToElements(nodes: DiagramNode[], edges: DiagramEdge[]): ThreatDragonElement[] {
    const nodeElements: ThreatDragonElement[] = nodes.map(node => ({
      id: node.id,
      type: this.mapNodeType(node.type),
      name: node.data.label,
      description: node.data.description || '',
      x: node.position.x,
      y: node.position.y,
      width: 120,
      height: 60,
      isTrustBoundary: node.type === 'trust-boundary'
    }));

    const flowElements: ThreatDragonElement[] = edges.map(edge => ({
      id: edge.id,
      type: 'tm.Flow' as const,
      name: edge.data?.label || 'Data Flow',
      description: edge.data?.description,
      x: 0,
      y: 0,
      source: edge.source,
      target: edge.target,
      protocol: edge.data?.protocol || 'HTTPS',
      attributes: {
        encrypted: edge.data?.encrypted ?? true,
        inScope: edge.data?.inScope ?? true,
        dataClassification: edge.data?.dataClassification,
        apiEndpoint: edge.data?.apiEndpoint,
      }
    }));

    return [...nodeElements, ...flowElements];
  }

  private static convertToTDThreats(threats: ThreatSuggestion[]): ThreatDragonThreat[] {
    return threats.map((threat, index) => ({
      id: threat.id,
      title: threat.title,
      status: 'Open' as const,
      severity: threat.severity === 'Critical' ? 'High' : threat.severity,
      description: threat.description,
      mitigation: threat.mitigations.join('; '),
      modelType: 'STRIDE' as const,
      threatType: threat.stride
    }));
  }

  private static mapElementType(tdType: string): DiagramNode['type'] {
    switch (tdType) {
      case 'tm.Process': return 'process';
      case 'tm.Store': return 'datastore';
      case 'tm.Actor': return 'external';
      case 'tm.Boundary': return 'trust-boundary';
      default: return 'process';
    }
  }

  private static mapNodeType(nodeType: DiagramNode['type']): ThreatDragonElement['type'] {
    switch (nodeType) {
      case 'process': return 'tm.Process';
      case 'datastore': return 'tm.Store';
      case 'external': return 'tm.Actor';
      case 'trust-boundary': return 'tm.Boundary';
      default: return 'tm.Process';
    }
  }

  private static mapThreatType(threatType: string): StrideCategory {
    const strideMap: Record<string, StrideCategory> = {
      'Spoofing': 'Spoofing',
      'Tampering': 'Tampering',
      'Repudiation': 'Repudiation',
      'Information disclosure': 'Information Disclosure',
      'Information Disclosure': 'Information Disclosure',
      'Denial of service': 'Denial of Service',
      'Denial of Service': 'Denial of Service',
      'Elevation of privilege': 'Elevation of Privilege',
      'Elevation of Privilege': 'Elevation of Privilege'
    };
    return strideMap[threatType] || 'Spoofing';
  }
}