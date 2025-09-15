export interface ThreatDragonElement {
  id: string;
  type: 'tm.Process' | 'tm.Store' | 'tm.Actor' | 'tm.Boundary' | 'tm.Flow';
  name: string;
  description?: string;
  x: number;
  y: number;
  width?: number;
  height?: number;
  // For boundaries
  isTrustBoundary?: boolean;
  // For flows
  source?: string;
  target?: string;
  protocol?: string;
  // Additional threat dragon specific properties
  attributes?: Record<string, any>;
}

export interface ThreatDragonThreat {
  id: string;
  title: string;
  status: 'Open' | 'Mitigated' | 'Not Applicable';
  severity: 'Low' | 'Medium' | 'High';
  description: string;
  mitigation?: string;
  modelType: 'STRIDE' | 'CIA' | 'LINDDUN';
  threatType: string; // STRIDE categories
  references?: string[];
}

export interface ThreatDragonDiagram {
  id: string;
  title: string;
  diagramType: 'STRIDE';
  placeholder: string;
  thumbnail: string;
  version: string;
  description?: string;
  elements: ThreatDragonElement[];
  threats: ThreatDragonThreat[];
}

export interface ThreatDragonModel {
  version: string;
  author: string;
  created: string;
  updated: string;
  title: string;
  description?: string;
  diagrams: ThreatDragonDiagram[];
  diagramTop: number;
  reviewer?: string;
  threatTop: number;
}