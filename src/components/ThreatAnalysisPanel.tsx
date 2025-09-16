import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AlertTriangle, Info, Zap, Filter, Target } from "lucide-react";
import { ThreatSuggestion } from "@/types/threat-model";
import { AddThreatDialog } from "@/components/AddThreatDialog";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface ThreatAnalysisPanelProps {
  threats: ThreatSuggestion[];
  onThreatSelect: (threat: ThreatSuggestion) => void;
  selectedThreat: ThreatSuggestion | null;
  onAddThreat: (threat: ThreatSuggestion) => void;
  availableNodes: Array<{ id: string; label: string }>;
  selectedNodeId?: string | null;
}

export const ThreatAnalysisPanel = ({ threats, onThreatSelect, selectedThreat, onAddThreat, availableNodes, selectedNodeId }: ThreatAnalysisPanelProps) => {
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "Critical": return "bg-threat-high text-white";
      case "High": return "bg-threat-high text-white";
      case "Medium": return "bg-threat-medium text-white";
      case "Low": return "bg-threat-low text-white";
      default: return "bg-secondary";
    }
  };

  const getStrideColor = (stride: string) => {
    const colors: { [key: string]: string } = {
      "Spoofing": "bg-red-500/20 text-red-400 border-red-500/30",
      "Tampering": "bg-orange-500/20 text-orange-400 border-orange-500/30",
      "Repudiation": "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
      "Information Disclosure": "bg-purple-500/20 text-purple-400 border-purple-500/30",
      "Denial of Service": "bg-blue-500/20 text-blue-400 border-blue-500/30",
      "Elevation of Privilege": "bg-green-500/20 text-green-400 border-green-500/30"
    };
    return colors[stride] || "bg-secondary";
  };

  const [showAllThreats, setShowAllThreats] = useState(true);
  
  // Filter threats based on selected node
  const filteredThreats = showAllThreats || !selectedNodeId 
    ? threats 
    : threats.filter(threat => 
        threat.affectedNodes.includes(selectedNodeId) || threat.affectedNodes.length === 0
      );

  const selectedNode = availableNodes.find(node => node.id === selectedNodeId);

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-threat-high" />
              <h2 className="text-lg font-semibold">Threat Analysis</h2>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              STRIDE-based security threat identification
            </p>
          </div>
          <AddThreatDialog 
            onAddThreat={onAddThreat}
            availableNodes={availableNodes}
          />
        </div>
        
        {/* Filter Controls */}
        {selectedNodeId && (
          <div className="mt-3 p-3 bg-muted/30 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">Selected: {selectedNode?.label}</span>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant={showAllThreats ? "default" : "outline"}
                  size="sm"
                  onClick={() => setShowAllThreats(true)}
                  className="text-xs"
                >
                  All Threats
                </Button>
                <Button
                  variant={!showAllThreats ? "default" : "outline"}
                  size="sm"
                  onClick={() => setShowAllThreats(false)}
                  className="text-xs"
                >
                  <Filter className="w-3 h-3 mr-1" />
                  Component Only
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {filteredThreats.length === 0 ? (
            <div className="text-center py-8">
              <Zap className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                {threats.length === 0 
                  ? "No threats identified yet. Add components to your diagram and click \"Analyze Threats\" to begin."
                  : selectedNodeId && !showAllThreats 
                    ? `No threats found for ${selectedNode?.label}. Select "All Threats" to see all identified threats.`
                    : "No threats match the current filter."
                }
              </p>
            </div>
          ) : (
            filteredThreats.map((threat) => (
              <Card 
                key={threat.id}
                className={cn(
                  "cursor-pointer transition-all duration-200 hover:shadow-md",
                  selectedThreat?.id === threat.id && "ring-2 ring-primary shadow-cyber"
                )}
                onClick={() => onThreatSelect(threat)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-sm font-medium leading-tight">
                      {threat.title}
                    </CardTitle>
                    <Badge className={getSeverityColor(threat.severity)}>
                      {threat.severity}
                    </Badge>
                  </div>
                  <Badge 
                    variant="outline" 
                    className={cn("w-fit text-xs", getStrideColor(threat.stride))}
                  >
                    {threat.stride}
                  </Badge>
                </CardHeader>
                
                <CardContent className="pt-0">
                  <p className="text-sm text-muted-foreground mb-3">
                    {threat.description}
                  </p>
                  
                  {threat.affectedNodes.length > 0 && (
                    <div className="mb-3">
                      <div className="text-xs font-medium text-foreground mb-1">
                        Affected Components:
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {threat.affectedNodes.map((nodeId) => (
                          <Badge key={nodeId} variant="secondary" className="text-xs">
                            {nodeId}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <div className="text-xs font-medium text-foreground mb-1">
                      Mitigations:
                    </div>
                    <div className="space-y-1">
                      {threat.mitigations.slice(0, 2).map((mitigation, idx) => (
                        <div key={idx} className="text-xs text-muted-foreground flex items-start gap-1">
                          <span className="text-accent">•</span>
                          <span>{mitigation}</span>
                        </div>
                      ))}
                      {threat.mitigations.length > 2 && (
                        <div className="text-xs text-accent">
                          +{threat.mitigations.length - 2} more...
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </ScrollArea>

      {threats.length > 0 && (
        <div className="p-4 border-t border-border">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              {filteredThreats.length} of {threats.length} threats {selectedNodeId && !showAllThreats ? 'for component' : 'shown'}
            </span>
            <div className="flex gap-2">
              <Badge variant="outline" className="text-xs">
                <span className="w-2 h-2 bg-threat-high rounded-full mr-1"></span>
                {filteredThreats.filter(t => t.severity === "High" || t.severity === "Critical").length} High+
              </Badge>
              <Badge variant="outline" className="text-xs">
                <span className="w-2 h-2 bg-threat-medium rounded-full mr-1"></span>
                {filteredThreats.filter(t => t.severity === "Medium").length} Medium
              </Badge>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};