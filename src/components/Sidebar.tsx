import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Calculator, FileDown, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarProps {
  activePanel: "threats" | "risk" | "export";
  onPanelChange: (panel: "threats" | "risk" | "export") => void;
  threatCount: number;
  riskCount: number;
}

export const Sidebar = ({ activePanel, onPanelChange, threatCount, riskCount }: SidebarProps) => {
  return (
    <aside className="w-64 bg-card border-r border-border p-4">
      <div className="space-y-2">
        <div className="text-sm font-medium text-muted-foreground mb-4">
          Analysis Panels
        </div>
        
        <Button
          variant={activePanel === "threats" ? "default" : "ghost"}
          className={cn(
            "w-full justify-start gap-3",
            activePanel === "threats" && "bg-primary text-primary-foreground shadow-cyber"
          )}
          onClick={() => onPanelChange("threats")}
        >
          <AlertTriangle className="w-4 h-4" />
          <span>Threat Analysis</span>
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
          <span>Risk Calculator</span>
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
          <FileDown className="w-4 h-4" />
          <span>Export Report</span>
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