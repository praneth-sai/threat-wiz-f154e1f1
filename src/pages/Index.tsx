import { useState } from "react";
import { DiagramCanvas } from "@/components/DiagramCanvas";
import { ThreatAnalysisPanel } from "@/components/ThreatAnalysisPanel";
import { RiskCalculator } from "@/components/RiskCalculator";
import { ExportPanel } from "@/components/ExportPanel";
import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";
import { ProjectDetailsPanel } from "@/components/ProjectDetailsPanel";
import { PropertiesPanel } from "@/components/PropertiesPanel";
import { GameSession } from "@/components/GameSession";
import { useToast } from "@/hooks/use-toast";
import { ThreatModel, DiagramNode, DiagramEdge, ThreatSuggestion, RiskAssessment, ProjectDetails } from "@/types/threat-model";

const Index = () => {
  const { toast } = useToast();
  const [currentModel, setCurrentModel] = useState<ThreatModel>({
    id: "default",
    name: "New Threat Model",
    nodes: [],
    edges: [],
    threats: [],
    riskAssessments: [],
    createdAt: new Date(),
    updatedAt: new Date()
  });
  
  const [activePanel, setActivePanel] = useState<"project" | "threats" | "risk" | "export" | "properties" | "game">("project");
  const [selectedThreat, setSelectedThreat] = useState<ThreatSuggestion | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const handleNodesChange = (nodes: DiagramNode[]) => {
    setCurrentModel(prev => ({
      ...prev,
      nodes,
      updatedAt: new Date()
    }));
  };

  const handleEdgesChange = (edges: DiagramEdge[]) => {
    setCurrentModel(prev => ({
      ...prev,
      edges,
      updatedAt: new Date()
    }));
  };

  const handleAddThreat = (threat: ThreatSuggestion) => {
    setCurrentModel(prev => ({
      ...prev,
      threats: [...prev.threats, threat],
      updatedAt: new Date()
    }));
  };

  const handleGenerateThreats = async () => {
    toast({
      title: "Analyzing Diagram",
      description: "Generating STRIDE-based threat suggestions...",
    });

    // Simulate AI analysis - will be replaced with actual API call
    setTimeout(() => {
      const mockThreats: ThreatSuggestion[] = [
        {
          id: "threat-1",
          title: "SQL Injection Attack",
          description: "Database queries may be vulnerable to injection attacks",
          stride: "Tampering",
          severity: "High",
          affectedNodes: currentModel.nodes.filter(n => n.type === "datastore").map(n => n.id),
          mitigations: ["Use parameterized queries", "Input validation", "Least privilege access"]
        },
        {
          id: "threat-2", 
          title: "Identity Spoofing",
          description: "External entities may impersonate legitimate users",
          stride: "Spoofing",
          severity: "Medium",
          affectedNodes: currentModel.nodes.filter(n => n.type === "external").map(n => n.id),
          mitigations: ["Multi-factor authentication", "Digital certificates", "Strong authentication"]
        }
      ];

      setCurrentModel(prev => ({
        ...prev,
        threats: mockThreats,
        updatedAt: new Date()
      }));

      toast({
        title: "Threats Identified",
        description: `Found ${mockThreats.length} potential threats based on STRIDE analysis`,
      });
    }, 2000);
  };

  const handleRiskAssessment = (threatId: string, assessment: RiskAssessment) => {
    setCurrentModel(prev => ({
      ...prev,
      riskAssessments: [
        ...prev.riskAssessments.filter(r => r.threatId !== threatId),
        assessment
      ],
      updatedAt: new Date()
    }));
  };

  const handleImport = (importedModel: ThreatModel) => {
    setCurrentModel(importedModel);
    setSelectedThreat(null);
    setActivePanel("threats");
    toast({
      title: "Model Imported",
      description: `Successfully imported "${importedModel.name}"`,
    });
  };

  const handleProjectDetailsUpdate = (details: ProjectDetails) => {
    setCurrentModel(prev => ({
      ...prev,
      projectDetails: details,
      updatedAt: new Date()
    }));
    toast({
      title: "Project Details Updated",
      description: "Project information has been saved successfully",
    });
  };

  const handleNodePropertiesUpdate = (nodeData: Partial<DiagramNode>) => {
    if (!selectedNodeId) return;
    
    const updatedNodes = currentModel.nodes.map(node =>
      node.id === selectedNodeId ? { ...node, ...nodeData } : node
    );
    
    setCurrentModel(prev => ({
      ...prev,
      nodes: updatedNodes,
      updatedAt: new Date()
    }));
    
    toast({
      title: "Component Updated",
      description: "Component properties have been saved",
    });
  };

  const handleNodeDelete = (nodeId: string) => {
    const updatedNodes = currentModel.nodes.filter(node => node.id !== nodeId);
    const updatedEdges = currentModel.edges.filter(edge => 
      edge.source !== nodeId && edge.target !== nodeId
    );
    
    setCurrentModel(prev => ({
      ...prev,
      nodes: updatedNodes,
      edges: updatedEdges,
      updatedAt: new Date()
    }));
    
    setSelectedNodeId(null);
    toast({
      title: "Component Deleted",
      description: "Component and its connections have been removed",
    });
  };

  const selectedNode = currentModel.nodes.find(node => node.id === selectedNodeId);

  return (
    <div className="min-h-screen bg-background">
      <Header 
        modelName={currentModel.name}
        onModelNameChange={(name) => setCurrentModel(prev => ({ ...prev, name }))}
        onImport={handleImport}
      />
      
      <div className="flex h-[calc(100vh-4rem)]">
        <Sidebar 
          activePanel={activePanel}
          onPanelChange={setActivePanel}
          threatCount={currentModel.threats.length}
          riskCount={currentModel.riskAssessments.length}
          hasSelectedNode={!!selectedNodeId}
        />
        
        <main className="flex-1 flex">
          <div className="flex-1 border-r border-border">
            <DiagramCanvas
              nodes={currentModel.nodes}
              edges={currentModel.edges}
              onNodesChange={handleNodesChange}
              onEdgesChange={handleEdgesChange}
              onGenerateThreats={handleGenerateThreats}
              selectedNodeId={selectedNodeId}
              onNodeSelect={setSelectedNodeId}
            />
          </div>
          
          <aside className="w-96 bg-card border-l border-border overflow-y-auto">
            {activePanel === "project" && (
              <ProjectDetailsPanel
                projectDetails={currentModel.projectDetails}
                onSave={handleProjectDetailsUpdate}
              />
            )}
            
            {activePanel === "threats" && (
              <ThreatAnalysisPanel
                threats={currentModel.threats}
                onThreatSelect={setSelectedThreat}
                selectedThreat={selectedThreat}
                onAddThreat={handleAddThreat}
                availableNodes={currentModel.nodes.map(n => ({ id: n.id, label: n.data.label }))}
                selectedNodeId={selectedNodeId}
              />
            )}
            
            {activePanel === "risk" && (
              <RiskCalculator
                threats={currentModel.threats}
                riskAssessments={currentModel.riskAssessments}
                onRiskAssessment={handleRiskAssessment}
              />
            )}
            
            {activePanel === "export" && (
              <ExportPanel
                threatModel={currentModel}
                onUpdateThreatModel={(updates) => 
                  setCurrentModel(prev => ({ ...prev, ...updates }))
                }
              />
            )}
            
            {activePanel === "properties" && (
              <PropertiesPanel
                selectedNode={selectedNode}
                onSave={handleNodePropertiesUpdate}
                onDelete={handleNodeDelete}
              />
            )}
            
            {activePanel === "game" && (
              <GameSession
                threatModel={currentModel}
                onGameComplete={(results) => {
                  toast({
                    title: "Game Completed",
                    description: `Found ${results.totalThreats} threats in ${results.sessionDuration} minutes`,
                  });
                }}
              />
            )}
          </aside>
        </main>
      </div>
    </div>
  );
};

export default Index;