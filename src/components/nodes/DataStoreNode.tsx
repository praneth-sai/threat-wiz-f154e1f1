import { Handle, Position } from "@xyflow/react";
import { Database } from "lucide-react";

export const DataStoreNode = ({ data }: { data: { label: string; description?: string } }) => {
  return (
    <div className="px-4 py-3 bg-card border-2 border-node-datastore rounded-lg shadow-lg min-w-[120px]">
      <Handle type="target" position={Position.Top} className="w-3 h-3" />
      <Handle type="source" position={Position.Bottom} className="w-3 h-3" />
      <Handle type="target" position={Position.Left} className="w-3 h-3" />
      <Handle type="source" position={Position.Right} className="w-3 h-3" />
      
      <div className="flex items-center gap-2">
        <Database className="w-4 h-4 text-node-datastore" />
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