export interface DiagramNode {
  id: string;
  type: "process" | "datastore" | "external" | "trust-boundary";
  position: { x: number; y: number };
  data: {
    label: string;
    description?: string;
    metadata?: any;
  };
}

export interface DiagramEdge {
  id: string;
  source: string;
  target: string;
  data?: {
    label?: string;
    apiEndpoint?: string;
    protocol?: string;
    encrypted?: boolean;
    inScope?: boolean;
    description?: string;
    dataClassification?: 'Public' | 'Internal' | 'Confidential' | 'Restricted';
  };
}

export interface ProjectDetails {
  name?: string;
  owner?: string;
  userStory?: string;
  architectureOverview?: string;
  scope?: string;
  objectives?: string[];
  assumptions?: string[];
  jiraLink?: string;
  confluenceLink?: string;
  externalReferences?: string[];
  confidentiality?: string;
  stakeholders?: Stakeholder[];
  tags?: string[];
}

export interface Stakeholder {
  name: string;
  role: string;
  email?: string;
  department?: string;
}

export interface ComplianceRequirement {
  standard: string;
  applicable: boolean;
  notes?: string;
}

export interface BusinessContext {
  businessImpact?: string;
  criticalAssets?: string[];
  dataClassification?: string;
}

export type StrideCategory = "Spoofing" | "Tampering" | "Repudiation" | "Information Disclosure" | "Denial of Service" | "Elevation of Privilege";

export interface ThreatSuggestion {
  id: string;
  title: string;
  description: string;
  stride: StrideCategory;
  severity: "Low" | "Medium" | "High" | "Critical";
  affectedNodes: string[];
  mitigations: string[];
}

export interface DreadScores {
  damage: number; // 1-10
  reproducibility: number; // 1-10
  exploitability: number; // 1-10
  affectedUsers: number; // 1-10
  discoverability: number; // 1-10
}

export interface RiskAssessment {
  id: string;
  threatId: string;
  methodology: "DREAD" | "CVSS";
  dreadScores?: DreadScores;
  cvssScore?: number;
  overallRisk: number; // 1-10
  priority: "Low" | "Medium" | "High" | "Critical";
  notes?: string;
  createdAt: Date;
}

export interface ThreatModel {
  id: string;
  name: string;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  threats: ThreatSuggestion[];
  riskAssessments: RiskAssessment[];
  createdAt: Date;
  updatedAt: Date;
  projectDetails?: ProjectDetails;
  stakeholders?: Stakeholder[];
  methodology?: string;
  complianceRequirements?: ComplianceRequirement[];
  businessContext?: BusinessContext;
}