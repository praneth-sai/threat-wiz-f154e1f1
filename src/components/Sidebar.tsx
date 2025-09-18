import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Shield, AlertTriangle, Calculator, Download, FileText, Settings, Gamepad2, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarProps {
  activePanel: "project" | "threats" | "risk" | "export" | "properties" | "game";
  onPanelChange: (panel: "project" | "threats" | "risk" | "export" | "properties" | "game") => void;
  threatCount: number;
  riskCount: number;
  hasSelectedNode?: boolean;
}

export const Sidebar = ({ 
  activePanel, 
  onPanelChange, 
  threatCount, 
  riskCount,
  hasSelectedNode = false
}: SidebarProps) => {
  return (
    <aside className="w-64 bg-card border-r border-border p-4">
      <div className="space-y-2">
        <div className="text-sm font-medium text-muted-foreground mb-4">
          Threat Modeling
        </div>
        
        <Button
          variant={activePanel === "project" ? "default" : "ghost"}
          className={cn(
            "w-full justify-start gap-3",
            activePanel === "project" && "bg-primary text-primary-foreground shadow-cyber"
          )}
          onClick={() => onPanelChange("project")}
        >
          <FileText className="w-4 h-4" />
          Project Details
        </Button>

        <Button
          variant={activePanel === "threats" ? "default" : "ghost"}
          className={cn(
            "w-full justify-start gap-3",
            activePanel === "threats" && "bg-primary text-primary-foreground shadow-cyber"
          )}
          onClick={() => onPanelChange("threats")}
        >
          <AlertTriangle className="w-4 h-4" />
          Threats
          {threatCount > 0 && (
            <Badge variant="secondary" className="ml-auto">
              {threatCount}
            </Badge>
          )}
        </Button>

        <Button
          variant={activePanel === "risk" ? "default" : "ghost"}
          className={cn(
            "w-full justify-start gap-3",
            activePanel === "risk" && "bg-primary text-primary-foreground shadow-cyber"
          )}
          onClick={() => onPanelChange("risk")}
        >
          <Calculator className="w-4 h-4" />
          Risk Calculator
          {riskCount > 0 && (
            <Badge variant="secondary" className="ml-auto">
              {riskCount}
            </Badge>
          )}
        </Button>

        <Button
          variant={activePanel === "export" ? "default" : "ghost"}
          className={cn(
            "w-full justify-start gap-3",
            activePanel === "export" && "bg-primary text-primary-foreground shadow-cyber"
          )}
          onClick={() => onPanelChange("export")}
        >
          <Download className="w-4 h-4" />
          Export & Publish
        </Button>

        <Separator />

        <Button
          variant={activePanel === "properties" ? "default" : "ghost"}
          onClick={() => onPanelChange("properties")}
          className={cn(
            "w-full justify-start gap-3",
            activePanel === "properties" && "bg-primary text-primary-foreground shadow-cyber"
          )}
          disabled={!hasSelectedNode}
        >
          <Settings className="w-4 h-4" />
          Properties
          {hasSelectedNode && (
            <Badge variant="secondary" className="ml-auto">
              1
            </Badge>
          )}
        </Button>

        <Button
          variant={activePanel === "game" ? "default" : "ghost"}
          onClick={() => onPanelChange("game")}
          className={cn(
            "w-full justify-start gap-3",
            activePanel === "game" && "bg-primary text-primary-foreground shadow-cyber"
          )}
        >
          <Gamepad2 className="w-4 h-4" />
          Game Mode
        </Button>
      </div>

      <div className="mt-8 p-4 rounded-lg bg-gradient-card border border-border">
        <div className="flex items-center gap-2 mb-2">
          <Zap className="w-4 h-4 text-accent" />
          <span className="text-sm font-medium">STRIDE Framework</span>
        </div>
        <div className="text-xs text-muted-foreground space-y-1">
          <div>• <span className="text-threat-high">Spoofing</span> - Identity verification</div>
          <div>• <span className="text-threat-medium">Tampering</span> - Data integrity</div>
          <div>• <span className="text-threat-info">Repudiation</span> - Non-denial</div>
          <div>• <span className="text-threat-high">Information Disclosure</span> - Confidentiality</div>
          <div>• <span className="text-threat-medium">Denial of Service</span> - Availability</div>
          <div>• <span className="text-threat-low">Elevation of Privilege</span> - Authorization</div>
        </div>
      </div>
    </aside>
  );
};