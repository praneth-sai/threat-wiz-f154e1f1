import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Server, Database, Users, Shield } from "lucide-react";
import { DiagramNode } from "@/types/threat-model";

interface NodeToolbarProps {
  onAddNode: (type: DiagramNode["type"]) => void;
}

export const NodeToolbar = ({ onAddNode }: NodeToolbarProps) => {
  const nodeTypes = [
    {
      type: "process" as const,
      label: "Process",
      icon: Server,
      description: "Business processes, web services, APIs",
      color: "text-node-process"
    },
    {
      type: "datastore" as const,
      label: "Data Store",
      icon: Database,
      description: "Databases, file systems, caches",
      color: "text-node-datastore"
    },
    {
      type: "external" as const,
      label: "External Entity",
      icon: Users,
      description: "Users, external systems, third parties",
      color: "text-node-external"
    },
    {
      type: "trust-boundary" as const,
      label: "Trust Boundary",
      icon: Shield,
      description: "Security perimeters, network boundaries",
      color: "text-node-boundary"
    }
  ];

  return (
    <div className="space-y-3">
      <div className="text-sm font-medium text-foreground">
        Add Components
      </div>
      
      <div className="grid grid-cols-2 gap-2">
        {nodeTypes.map(({ type, label, icon: Icon, description, color }) => (
          <Button
            key={type}
            variant="outline"
            size="sm"
            onClick={() => onAddNode(type)}
            className="h-auto p-3 flex flex-col items-start gap-2 hover:bg-secondary/50 transition-all duration-200"
          >
            <div className="flex items-center gap-2 w-full">
              <Icon className={`w-4 h-4 ${color}`} />
              <span className="text-xs font-medium">{label}</span>
            </div>
            <div className="text-xs text-muted-foreground text-left">
              {description}
            </div>
          </Button>
        ))}
      </div>

      <div className="text-xs text-muted-foreground">
        💡 Drag to connect components with data flows
      </div>
    </div>
  );
};