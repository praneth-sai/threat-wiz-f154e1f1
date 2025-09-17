import { useCallback, useRef, useState } from 'react';

interface HistoryState {
  nodes: any[];
  edges: any[];
  boundaries?: any[];
}

export const useUndoRedo = (initialState: HistoryState) => {
  const [currentState, setCurrentState] = useState<HistoryState>(initialState);
  const undoStack = useRef<HistoryState[]>([]);
  const redoStack = useRef<HistoryState[]>([]);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const pushHistory = useCallback((state: HistoryState) => {
    undoStack.current.push(JSON.parse(JSON.stringify(currentState)));
    if (undoStack.current.length > 50) {
      undoStack.current.shift();
    }
    redoStack.current = [];
    setCurrentState(state);
    setCanUndo(undoStack.current.length > 0);
    setCanRedo(false);
  }, [currentState]);

  const undo = useCallback(() => {
    const previous = undoStack.current.pop();
    if (previous) {
      redoStack.current.push(JSON.parse(JSON.stringify(currentState)));
      setCurrentState(previous);
      setCanUndo(undoStack.current.length > 0);
      setCanRedo(true);
      return previous;
    }
    return null;
  }, [currentState]);

  const redo = useCallback(() => {
    const next = redoStack.current.pop();
    if (next) {
      undoStack.current.push(JSON.parse(JSON.stringify(currentState)));
      setCurrentState(next);
      setCanUndo(true);
      setCanRedo(redoStack.current.length > 0);
      return next;
    }
    return null;
  }, [currentState]);

  return {
    currentState,
    pushHistory,
    undo,
    redo,
    canUndo,
    canRedo,
    setCurrentState
  };
};