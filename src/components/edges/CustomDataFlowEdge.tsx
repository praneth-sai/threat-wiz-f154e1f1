import React from 'react';
import {
  BaseEdge,
  EdgeLabelRenderer,
  EdgeProps,
  getBezierPath,
  useReactFlow,
} from '@xyflow/react';
import { Lock, Unlock, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

const CustomDataFlowEdge: React.FC<EdgeProps> = ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  markerEnd,
}) => {
  const { setEdges } = useReactFlow();
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  const isEncrypted = data?.encrypted;
  const isInScope = data?.inScope !== false; // Default to true
  const protocol = data?.protocol || 'HTTP';
  const dataClassification = data?.dataClassification;

  const edgeStyles = cn(
    "stroke-2 transition-all duration-200",
    isInScope ? "stroke-primary" : "stroke-muted-foreground",
    !isInScope && "stroke-dasharray-[5,5]",
    isEncrypted && "drop-shadow-[0_0_4px_hsl(var(--accent))]"
  );

  return (
    <>
      <BaseEdge
        path={edgePath}
        markerEnd={markerEnd}
        className={edgeStyles}
      />
      <EdgeLabelRenderer>
        <div
          style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            fontSize: 11,
            pointerEvents: 'all',
          }}
          className="nodrag nopan"
        >
          <div className="flex items-center gap-1 bg-card/90 backdrop-blur-sm border border-border rounded-md px-2 py-1 shadow-sm">
            {/* Encryption indicator */}
            {isEncrypted ? (
              <Lock className="w-3 h-3 text-accent" />
            ) : (
              <Unlock className="w-3 h-3 text-muted-foreground" />
            )}
            
            {/* Protocol badge */}
            <Badge 
              variant="outline" 
              className={cn(
                "text-xs px-1 py-0 h-auto",
                !isInScope && "opacity-60"
              )}
            >
              {String(protocol)}
            </Badge>

            {/* Data classification indicator */}
            {dataClassification && (
              <Badge 
                variant="outline"
                className={cn(
                  "text-xs px-1 py-0 h-auto",
                  dataClassification === 'Restricted' && "text-threat-high border-threat-high",
                  dataClassification === 'Confidential' && "text-threat-medium border-threat-medium",
                  dataClassification === 'Internal' && "text-threat-low border-threat-low"
                )}
              >
                {String(dataClassification)}
              </Badge>
            )}

            {/* Out of scope indicator */}
            {!isInScope && (
              <AlertCircle className="w-3 h-3 text-muted-foreground" />
            )}

            {/* Flow label */}
            {data?.label && (
              <span className="text-xs text-foreground max-w-20 truncate">
                {String(data.label)}
              </span>
            )}
          </div>
        </div>
      </EdgeLabelRenderer>
    </>
  );
};

export default CustomDataFlowEdge;