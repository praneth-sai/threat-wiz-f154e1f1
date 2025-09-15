import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Calculator, Save, AlertTriangle } from "lucide-react";
import { ThreatSuggestion, RiskAssessment, DreadScores } from "@/types/threat-model";
import { useToast } from "@/hooks/use-toast";

interface RiskCalculatorProps {
  threats: ThreatSuggestion[];
  riskAssessments: RiskAssessment[];
  onRiskAssessment: (threatId: string, assessment: RiskAssessment) => void;
}

export const RiskCalculator = ({ threats, riskAssessments, onRiskAssessment }: RiskCalculatorProps) => {
  const { toast } = useToast();
  const [selectedThreatId, setSelectedThreatId] = useState<string>("");
  const [methodology, setMethodology] = useState<"DREAD" | "CVSS">("DREAD");
  const [dreadScores, setDreadScores] = useState<DreadScores>({
    damage: 5,
    reproducibility: 5,
    exploitability: 5,
    affectedUsers: 5,
    discoverability: 5
  });
  const [notes, setNotes] = useState("");

  const selectedThreat = threats.find(t => t.id === selectedThreatId);
  const existingAssessment = riskAssessments.find(r => r.threatId === selectedThreatId);

  const calculateDreadScore = () => {
    const total = Object.values(dreadScores).reduce((sum, score) => sum + score, 0);
    return Math.round((total / 50) * 10 * 10) / 10; // Scale to 1-10
  };

  const getDreadRiskLevel = (score: number) => {
    if (score >= 8) return { level: "Critical", color: "bg-threat-high" };
    if (score >= 6) return { level: "High", color: "bg-threat-high" };
    if (score >= 4) return { level: "Medium", color: "bg-threat-medium" };
    return { level: "Low", color: "bg-threat-low" };
  };

  const handleSaveAssessment = () => {
    if (!selectedThreatId) return;

    const overallRisk = calculateDreadScore();
    const { level } = getDreadRiskLevel(overallRisk);

    const assessment: RiskAssessment = {
      id: `risk-${selectedThreatId}-${Date.now()}`,
      threatId: selectedThreatId,
      methodology,
      dreadScores: methodology === "DREAD" ? dreadScores : undefined,
      overallRisk,
      priority: level as "Low" | "Medium" | "High" | "Critical",
      notes: notes.trim() || undefined,
      createdAt: new Date()
    };

    onRiskAssessment(selectedThreatId, assessment);
    
    toast({
      title: "Risk Assessment Saved",
      description: `${level} priority risk assessment completed for "${selectedThreat?.title}"`,
    });

    // Reset form
    setNotes("");
    setDreadScores({
      damage: 5,
      reproducibility: 5,
      exploitability: 5,
      affectedUsers: 5,
      discoverability: 5
    });
  };

  const dreadFactors = [
    { key: "damage" as keyof DreadScores, label: "Damage Potential", description: "How bad would an attack be?" },
    { key: "reproducibility" as keyof DreadScores, label: "Reproducibility", description: "How easy is it to reproduce?" },
    { key: "exploitability" as keyof DreadScores, label: "Exploitability", description: "How easy is it to exploit?" },
    { key: "affectedUsers" as keyof DreadScores, label: "Affected Users", description: "How many users are affected?" },
    { key: "discoverability" as keyof DreadScores, label: "Discoverability", description: "How easy is it to discover?" }
  ];

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <Calculator className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-semibold">Risk Calculator</h2>
        </div>
        <p className="text-sm text-muted-foreground mt-1">
          DREAD methodology for risk scoring
        </p>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-6">
          {threats.length === 0 ? (
            <div className="text-center py-8">
              <AlertTriangle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                No threats to assess. Run threat analysis first.
              </p>
            </div>
          ) : (
            <>
              <div>
                <Label className="text-sm font-medium">Select Threat to Assess</Label>
                <Select value={selectedThreatId} onValueChange={setSelectedThreatId}>
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Choose a threat..." />
                  </SelectTrigger>
                  <SelectContent>
                    {threats.map((threat) => (
                      <SelectItem key={threat.id} value={threat.id}>
                        <div className="flex items-center gap-2">
                          <Badge className="text-xs">
                            {threat.severity}
                          </Badge>
                          <span>{threat.title}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedThreat && (
                <>
                  <Card className="bg-muted/30">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">{selectedThreat.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground mb-2">
                        {selectedThreat.description}
                      </p>
                      <Badge variant="outline" className="text-xs">
                        {selectedThreat.stride}
                      </Badge>
                    </CardContent>
                  </Card>

                  <div>
                    <Label className="text-sm font-medium">DREAD Factors</Label>
                    <div className="mt-3 space-y-4">
                      {dreadFactors.map(({ key, label, description }) => (
                        <div key={key}>
                          <div className="flex items-center justify-between mb-2">
                            <div>
                              <Label className="text-sm">{label}</Label>
                              <p className="text-xs text-muted-foreground">{description}</p>
                            </div>
                            <Badge variant="secondary" className="text-xs">
                              {dreadScores[key]}/10
                            </Badge>
                          </div>
                          <Slider
                            value={[dreadScores[key]]}
                            onValueChange={(value) => 
                              setDreadScores(prev => ({ ...prev, [key]: value[0] }))
                            }
                            max={10}
                            min={1}
                            step={1}
                            className="w-full"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <Card className="bg-gradient-card">
                    <CardContent className="pt-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-medium">Overall Risk Score</div>
                          <div className="text-2xl font-bold text-primary">
                            {calculateDreadScore()}/10
                          </div>
                        </div>
                        <Badge className={getDreadRiskLevel(calculateDreadScore()).color}>
                          {getDreadRiskLevel(calculateDreadScore()).level}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>

                  <div>
                    <Label className="text-sm font-medium">Assessment Notes</Label>
                    <Textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Additional context, assumptions, or mitigation notes..."
                      className="mt-2"
                      rows={3}
                    />
                  </div>

                  <Button 
                    onClick={handleSaveAssessment}
                    className="w-full bg-gradient-primary"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    Save Risk Assessment
                  </Button>

                  {existingAssessment && (
                    <Card className="border-accent/30">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm text-accent">Previous Assessment</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm">Risk Score: {existingAssessment.overallRisk}/10</span>
                          <Badge className={getDreadRiskLevel(existingAssessment.overallRisk).color}>
                            {existingAssessment.priority}
                          </Badge>
                        </div>
                        {existingAssessment.notes && (
                          <p className="text-xs text-muted-foreground">{existingAssessment.notes}</p>
                        )}
                      </CardContent>
                    </Card>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </ScrollArea>
    </div>
  );
};