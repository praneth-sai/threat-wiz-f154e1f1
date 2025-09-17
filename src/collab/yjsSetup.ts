import * as Y from 'yjs';
import { WebsocketProvider } from 'y-websocket';

export interface CollabSetup {
  doc: Y.Doc;
  provider: WebsocketProvider;
  nodesMap: Y.Map<any>;
  edgesMap: Y.Map<any>;
  boundariesMap: Y.Map<any>;
  awareness: any;
}

export function setupCollaboration(
  docId: string,
  onUpdate?: (data: { nodes: any[]; edges: any[]; boundaries: any[] }) => void
): CollabSetup {
  const doc = new Y.Doc();
  
  // Use a mock WebSocket URL for now - replace with your actual WebSocket server
  const wsUrl = process.env.NODE_ENV === 'development' 
    ? 'ws://localhost:1234' 
    : 'wss://your-ws-server.com';
    
  const provider = new WebsocketProvider(wsUrl, docId, doc);
  
  const nodesMap = doc.getMap('nodes');
  const edgesMap = doc.getMap('edges');
  const boundariesMap = doc.getMap('boundaries');

  // Set up observers for real-time updates
  const observer = () => {
    if (onUpdate) {
      const nodes = Array.from(nodesMap.values());
      const edges = Array.from(edgesMap.values());
      const boundaries = Array.from(boundariesMap.values());
      onUpdate({ nodes, edges, boundaries });
    }
  };

  nodesMap.observe(observer);
  edgesMap.observe(observer);
  boundariesMap.observe(observer);

  return {
    doc,
    provider,
    nodesMap,
    edgesMap,
    boundariesMap,
    awareness: provider.awareness
  };
}

export function updateCollabNode(setup: CollabSetup, node: any) {
  setup.nodesMap.set(node.id, node);
}

export function updateCollabEdge(setup: CollabSetup, edge: any) {
  setup.edgesMap.set(edge.id, edge);
}

export function updateCollabBoundary(setup: CollabSetup, boundary: any) {
  setup.boundariesMap.set(boundary.id, boundary);
}

export function deleteCollabNode(setup: CollabSetup, nodeId: string) {
  setup.nodesMap.delete(nodeId);
}

export function deleteCollabEdge(setup: CollabSetup, edgeId: string) {
  setup.edgesMap.delete(edgeId);
}

export function deleteCollabBoundary(setup: CollabSetup, boundaryId: string) {
  setup.boundariesMap.delete(boundaryId);
}