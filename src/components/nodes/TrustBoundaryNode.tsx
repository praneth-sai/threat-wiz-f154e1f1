import { Handle, Position } from "@xyflow/react";
import { Shield } from "lucide-react";

export const TrustBoundaryNode = ({ data }: { data: { label: string; description?: string } }) => {
  return (
    <div className="px-4 py-3 bg-card border-2 border-node-boundary rounded-lg shadow-lg min-w-[120px] border-dashed">
      <Handle type="target" position={Position.Top} className="w-3 h-3" />
      <Handle type="source" position={Position.Bottom} className="w-3 h-3" />
      <Handle type="target" position={Position.Left} className="w-3 h-3" />
      <Handle type="source" position={Position.Right} className="w-3 h-3" />
      
      <div className="flex items-center gap-2">
        <Shield className="w-4 h-4 text-node-boundary" />
        <div>
          <div className="text-sm font-medium text-foreground">{data.label}</div>
          {data.description && (
            <div className="text-xs text-muted-foreground">{data.description}</div>
          )}
        </div>
      </div>
    </div>
  );
};