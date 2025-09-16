import { useCallback, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge,
  Node,
  NodeTypes,
  EdgeTypes,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Zap, Plus } from "lucide-react";
import { DiagramNode, DiagramEdge } from "@/types/threat-model";
import { ProcessNode } from "./nodes/ProcessNode";
import { DataStoreNode } from "./nodes/DataStoreNode";
import { ExternalEntityNode } from "./nodes/ExternalEntityNode";
import { TrustBoundaryNode } from "./nodes/TrustBoundaryNode";
import { NodeToolbar } from "./NodeToolbar";
import CustomDataFlowEdge from "./edges/CustomDataFlowEdge";
import { EdgePropertiesDialog } from "./EdgePropertiesDialog";

const nodeTypes: NodeTypes = {
  process: ProcessNode,
  datastore: DataStoreNode,
  external: ExternalEntityNode,
  "trust-boundary": TrustBoundaryNode,
};

const edgeTypes: EdgeTypes = {
  custom: CustomDataFlowEdge,
};

interface DiagramCanvasProps {
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  onNodesChange: (nodes: DiagramNode[]) => void;
  onEdgesChange: (edges: DiagramEdge[]) => void;
  onGenerateThreats: () => void;
  selectedNodeId?: string;
  onNodeSelect: (nodeId: string | null) => void;
}

export const DiagramCanvas = ({ 
  nodes, 
  edges, 
  onNodesChange, 
  onEdgesChange, 
  onGenerateThreats, 
  selectedNodeId,
  onNodeSelect 
}: DiagramCanvasProps) => {
  const [reactFlowNodes, setReactFlowNodes, onNodesChange_] = useNodesState([]);
  const [reactFlowEdges, setReactFlowEdges, onEdgesChange_] = useEdgesState([]);
  const [nodeIdCounter, setNodeIdCounter] = useState(1);
  const [edgeIdCounter, setEdgeIdCounter] = useState(1);
  const [edgePropertiesDialog, setEdgePropertiesDialog] = useState<{
    open: boolean;
    edge: DiagramEdge | null;
  }>({ open: false, edge: null });

  const onConnect = useCallback(
    (params: Connection) => {
      const newEdge: Edge = {
        ...params,
        id: `edge-${edgeIdCounter}`,
        type: 'custom',
        data: {
          label: 'Data Flow',
          protocol: 'HTTPS',
          encrypted: true,
          inScope: true,
        },
      };
      setReactFlowEdges((eds) => [...eds, newEdge]);
      setEdgeIdCounter(prev => prev + 1);
      
      // Convert to DiagramEdge and update parent
      const diagramEdge: DiagramEdge = {
        id: newEdge.id,
        source: newEdge.source!,
        target: newEdge.target!,
        data: newEdge.data,
      };
      onEdgesChange([...edges, diagramEdge]);
    },
    [setReactFlowEdges, edgeIdCounter, edges, onEdgesChange]
  );

  const addNode = (type: DiagramNode["type"]) => {
    const newNode: Node = {
      id: `${type}-${nodeIdCounter}`,
      type,
      position: { x: 100 + nodeIdCounter * 50, y: 100 + nodeIdCounter * 50 },
      data: { 
        label: `${type.charAt(0).toUpperCase() + type.slice(1)} ${nodeIdCounter}`,
        description: `New ${type} component`
      },
    };

    setReactFlowNodes((nds) => nds.concat(newNode));
    setNodeIdCounter((counter) => counter + 1);
  };

  const handleNodesChange = useCallback((changes: any) => {
    onNodesChange_(changes);
    // Convert React Flow nodes to our DiagramNode format
    const updatedNodes: DiagramNode[] = reactFlowNodes.map(node => ({
      id: node.id,
      type: node.type as DiagramNode["type"],
      position: node.position,
      data: node.data
    }));
    onNodesChange(updatedNodes);
  }, [onNodesChange_, reactFlowNodes, onNodesChange]);

  const handleEdgesChange = useCallback((changes: any) => {
    onEdgesChange_(changes);
    // Convert React Flow edges to our DiagramEdge format
    const updatedEdges: DiagramEdge[] = reactFlowEdges.map(edge => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      data: edge.data
    }));
    onEdgesChange(updatedEdges);
  }, [onEdgesChange_, reactFlowEdges, onEdgesChange]);

  const handleNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    onNodeSelect(node.id === selectedNodeId ? null : node.id);
  }, [selectedNodeId, onNodeSelect]);

  const handleEdgeDoubleClick = useCallback((event: React.MouseEvent, edge: Edge) => {
    const diagramEdge: DiagramEdge = {
      id: edge.id,
      source: edge.source,
      target: edge.target,
      data: edge.data
    };
    setEdgePropertiesDialog({ open: true, edge: diagramEdge });
  }, []);

  const handleEdgePropertiesSave = useCallback((updatedEdge: DiagramEdge) => {
    // Update ReactFlow edges
    setReactFlowEdges(edges => 
      edges.map(edge => 
        edge.id === updatedEdge.id 
          ? { ...edge, data: updatedEdge.data }
          : edge
      )
    );
    
    // Update parent edges
    const updatedEdges = edges.map(edge =>
      edge.id === updatedEdge.id ? updatedEdge : edge
    );
    onEdgesChange(updatedEdges);
  }, [edges, onEdgesChange, setReactFlowEdges]);

  return (
    <div className="h-full bg-background relative">
      <div className="absolute top-4 left-4 z-10">
        <Card className="p-4 bg-card/95 backdrop-blur-sm border-border">
          <NodeToolbar onAddNode={addNode} />
        </Card>
      </div>

      <div className="absolute top-4 right-4 z-10">
        <Button 
          onClick={onGenerateThreats}
          className="bg-gradient-primary hover:shadow-cyber transition-all duration-300"
          disabled={reactFlowNodes.length === 0}
        >
          <Zap className="w-4 h-4 mr-2" />
          Analyze Threats
        </Button>
      </div>

      <ReactFlow
        nodes={reactFlowNodes.map(node => ({
          ...node,
          selected: node.id === selectedNodeId
        }))}
        edges={reactFlowEdges}
        onNodesChange={handleNodesChange}
        onEdgesChange={handleEdgesChange}
        onConnect={onConnect}
        onNodeClick={handleNodeClick}
        onEdgeDoubleClick={handleEdgeDoubleClick}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        className="bg-background"
        fitView
      >
        <Background 
          color="hsl(var(--muted-foreground) / 0.3)" 
          gap={20} 
          size={1} 
        />
        <Controls className="bg-card border border-border" />
        <MiniMap 
          className="bg-card border border-border"
          nodeColor={(node) => {
            switch (node.type) {
              case "process": return "hsl(var(--node-process))";
              case "datastore": return "hsl(var(--node-datastore))";
              case "external": return "hsl(var(--node-external))";
              case "trust-boundary": return "hsl(var(--node-trust-boundary))";
              default: return "hsl(var(--primary))";
            }
          }}
        />
      </ReactFlow>

      {reactFlowNodes.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="text-6xl mb-4">🛡️</div>
            <h3 className="text-xl font-semibold mb-2">Start Building Your Threat Model</h3>
            <p className="text-muted-foreground mb-4">
              Add components to your data flow diagram to begin threat analysis
            </p>
            <Button onClick={() => addNode("process")} className="bg-gradient-primary">
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Component
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};