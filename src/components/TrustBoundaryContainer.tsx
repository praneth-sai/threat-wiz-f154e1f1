import React from 'react';
import { Rnd } from 'react-rnd';

interface TrustBoundaryContainerProps {
  boundary: {
    id: string;
    name: string;
    x: number;
    y: number;
    width: number;
    height: number;
    metadata?: any;
  };
  onUpdate: (boundary: any) => void;
  onDelete?: (id: string) => void;
  selected?: boolean;
  onClick?: () => void;
}

export const TrustBoundaryContainer: React.FC<TrustBoundaryContainerProps> = ({
  boundary,
  onUpdate,
  onDelete,
  selected,
  onClick
}) => {
  return (
    <Rnd
      size={{ width: boundary.width, height: boundary.height }}
      position={{ x: boundary.x, y: boundary.y }}
      onDragStop={(e, d) => {
        onUpdate({
          ...boundary,
          x: d.x,
          y: d.y
        });
      }}
      onResizeStop={(e, direction, ref, delta, position) => {
        onUpdate({
          ...boundary,
          width: parseInt(ref.style.width),
          height: parseInt(ref.style.height),
          ...position
        });
      }}
      bounds="parent"
      className={`trust-boundary ${selected ? 'selected' : ''}`}
      onClick={onClick}
      enableResizing={{
        top: true,
        right: true,
        bottom: true,
        left: true,
        topRight: true,
        bottomRight: true,
        bottomLeft: true,
        topLeft: true,
      }}
    >
      <div className="boundary-header bg-primary/10 border-b border-primary/20 px-2 py-1 text-xs font-medium text-primary">
        {boundary.name}
      </div>
      <div className="boundary-body h-full border-2 border-dashed border-primary/30 bg-primary/5">
        {/* Nodes are rendered by the canvas and visually appear inside */}
      </div>
      {selected && onDelete && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (confirm('Delete this trust boundary?')) {
              onDelete(boundary.id);
            }
          }}
          className="absolute -top-2 -right-2 w-6 h-6 bg-destructive text-destructive-foreground rounded-full text-xs flex items-center justify-center hover:bg-destructive/80"
        >
          ×
        </button>
      )}
    </Rnd>
  );
};