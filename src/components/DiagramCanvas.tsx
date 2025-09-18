import { useCallback, useState, useEffect, useRef } from "react";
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
  applyNodeChanges,
  Panel,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Zap, Plus, Undo, Redo } from "lucide-react";
import { DiagramNode, DiagramEdge } from "@/types/threat-model";
import { ProcessNode } from "./nodes/ProcessNode";
import { DataStoreNode } from "./nodes/DataStoreNode";
import { ExternalEntityNode } from "./nodes/ExternalEntityNode";
import { TrustBoundaryNode } from "./nodes/TrustBoundaryNode";
import { NodeToolbar } from "./NodeToolbar";
import CustomDataFlowEdge from "./edges/CustomDataFlowEdge";
import { EdgePropertiesDialog } from "./EdgePropertiesDialog";
import { nextDefaultName } from "@/utils/namingUtils";
import { useUndoRedo } from "@/hooks/useUndoRedo";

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
  const [selectedNodes, setSelectedNodes] = useState<string[]>([]);
  const rfInstance = useRef<any>(null);

  const { 
    currentState, 
    pushHistory, 
    undo, 
    redo, 
    canUndo, 
    canRedo 
  } = useUndoRedo({ 
    nodes: [], 
    edges: [] 
  });

  const onConnect = useCallback(
    (params: Connection) => {
      if (!params.source || !params.target) return;

      // Push current state to history before making changes
      pushHistory({ nodes, edges });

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
    [setReactFlowEdges, edgeIdCounter, edges, nodes, onEdgesChange, pushHistory]
  );

  const addNode = useCallback((type: DiagramNode["type"]) => {
    // Push current state to history before making changes
    pushHistory({ nodes, edges });

    const position = { x: 100 + nodeIdCounter * 50, y: 100 + nodeIdCounter * 50 };
    const existingNames = nodes
      .filter(n => n.type === type)
      .map(n => n.data.label);
    
    const label = nextDefaultName(existingNames, type);
    
    const newNode: Node = {
      id: `${type}-${nodeIdCounter}`,
      type,
      position,
      data: { 
        label,
        description: `Description for ${label}`
      },
    };

    setReactFlowNodes((nds) => nds.concat(newNode));
    setNodeIdCounter((counter) => counter + 1);

    // Also update parent component
    const diagramNode: DiagramNode = {
      id: newNode.id,
      type: newNode.type as DiagramNode["type"],
      position: newNode.position,
      data: newNode.data as { label: string; description?: string }
    };
    onNodesChange([...nodes, diagramNode]);
  }, [nodeIdCounter, nodes, edges, onNodesChange, pushHistory]);

  const handleNodesChange = useCallback((changes: any) => {
    // Check if this is a position change (drag) to push to history
    const hasPositionChange = changes.some((change: any) => change.type === 'position' && change.dragging === false);
    if (hasPositionChange) {
      pushHistory({ nodes, edges });
    }

    onNodesChange_(changes);
    
    // Convert React Flow nodes to our DiagramNode format
    const updatedReactFlowNodes = applyNodeChanges(changes, reactFlowNodes);
    const updatedNodes: DiagramNode[] = updatedReactFlowNodes.map(node => ({
      id: node.id,
      type: node.type as DiagramNode["type"],
      position: node.position,
      data: node.data as { label: string; description?: string }
    }));
    onNodesChange(updatedNodes);
  }, [onNodesChange_, reactFlowNodes, nodes, edges, onNodesChange, pushHistory]);

  const handleEdgesChange = useCallback((changes: any) => {
    onEdgesChange_(changes);
    // Sync with parent component
    const updatedEdges: DiagramEdge[] = reactFlowEdges.map(edge => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      data: edge.data
    }));
    onEdgesChange(updatedEdges);
  }, [onEdgesChange_, reactFlowEdges, onEdgesChange]);

  const handleNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    // Handle multi-selection with Ctrl/Cmd key
    if (event.ctrlKey || event.metaKey) {
      setSelectedNodes(prev => 
        prev.includes(node.id) 
          ? prev.filter(id => id !== node.id)
          : [...prev, node.id]
      );
    } else {
      setSelectedNodes([node.id]);
    }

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
    // Push current state to history before making changes
    pushHistory({ nodes, edges });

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
  }, [edges, nodes, onEdgesChange, setReactFlowEdges, pushHistory]);

  // Keyboard shortcuts handler
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Undo/Redo
      if ((event.ctrlKey || event.metaKey) && event.key === 'z' && !event.shiftKey) {
        event.preventDefault();
        const previousState = undo();
        if (previousState) {
          onNodesChange(previousState.nodes);
          onEdgesChange(previousState.edges);
        }
      }
      
      if ((event.ctrlKey || event.metaKey) && (event.key === 'y' || (event.key === 'z' && event.shiftKey))) {
        event.preventDefault();
        const nextState = redo();
        if (nextState) {
          onNodesChange(nextState.nodes);
          onEdgesChange(nextState.edges);
        }
      }

      // Delete selected nodes/edges
      if ((event.key === 'Delete' || event.key === 'Backspace') && selectedNodes.length > 0) {
        event.preventDefault();
        pushHistory({ nodes, edges });
        
        const remainingNodes = nodes.filter(node => !selectedNodes.includes(node.id));
        const remainingEdges = edges.filter(edge => 
          !selectedNodes.includes(edge.source) && !selectedNodes.includes(edge.target)
        );
        
        onNodesChange(remainingNodes);
        onEdgesChange(remainingEdges);
        setSelectedNodes([]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo, selectedNodes, nodes, edges, onNodesChange, onEdgesChange, pushHistory]);

  return (
    <div className="h-full bg-background relative">
      <div className="absolute top-4 left-4 z-10">
        <Card className="p-4 bg-card/95 backdrop-blur-sm border-border">
          <NodeToolbar onAddNode={addNode} />
        </Card>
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
        
        <Panel position="top-right" className="space-x-2">
          <Button
            onClick={() => {
              const previousState = undo();
              if (previousState) {
                onNodesChange(previousState.nodes);
                onEdgesChange(previousState.edges);
              }
            }}
            disabled={!canUndo}
            variant="outline"
            size="sm"
            title="Undo (Ctrl+Z)"
          >
            <Undo className="w-4 h-4" />
          </Button>
          <Button
            onClick={() => {
              const nextState = redo();
              if (nextState) {
                onNodesChange(nextState.nodes);
                onEdgesChange(nextState.edges);
              }
            }}
            disabled={!canRedo}
            variant="outline"
            size="sm"
            title="Redo (Ctrl+Y)"
          >
            <Redo className="w-4 h-4" />
          </Button>
          <Button 
            onClick={onGenerateThreats}
            className="bg-gradient-primary hover:shadow-cyber transition-all duration-300"
            disabled={reactFlowNodes.length === 0}
          >
            <Zap className="w-4 h-4 mr-2" />
            Analyze Threats
          </Button>
        </Panel>

        <Panel position="bottom-left" className="text-xs text-muted-foreground bg-background/80 p-2 rounded">
          <div>Shortcuts: Ctrl+Z (Undo) | Ctrl+Y (Redo) | Del (Delete) | Ctrl+Click (Multi-select)</div>
        </Panel>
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

      <EdgePropertiesDialog
        open={edgePropertiesDialog.open}
        onOpenChange={(open) => setEdgePropertiesDialog(prev => ({ ...prev, open }))}
        edge={edgePropertiesDialog.edge}
        onSave={handleEdgePropertiesSave}
      />
    </div>
  );
};