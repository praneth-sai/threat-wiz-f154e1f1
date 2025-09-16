import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { FileDown, FileText, Download, Calendar, Code, Settings } from "lucide-react";
import { ThreatModel } from "@/types/threat-model";
import { useToast } from "@/hooks/use-toast";
import jsPDF from "jspdf";
import { ThreatDragonConverter } from "@/lib/threatDragonConverter";
import { ProjectDetailsDialog } from "@/components/ProjectDetailsDialog";

interface ExportPanelProps {
  threatModel: ThreatModel;
  onUpdateThreatModel: (updates: Partial<ThreatModel>) => void;
}

export const ExportPanel = ({ threatModel, onUpdateThreatModel }: ExportPanelProps) => {
  const { toast } = useToast();
  const [isExporting, setIsExporting] = useState(false);
  const [projectDetailsOpen, setProjectDetailsOpen] = useState(false);

  const generateMarkdownReport = () => {
    const { 
      name, 
      nodes, 
      edges, 
      threats, 
      riskAssessments, 
      createdAt, 
      updatedAt, 
      projectDetails,
      stakeholders,
      complianceRequirements,
      businessContext 
    } = threatModel;
    
    let markdown = `# Threat Model Report: ${name}\n\n`;
    markdown += `**Generated:** ${new Date().toLocaleString()}\n`;
    markdown += `**Created:** ${createdAt.toLocaleString()}\n`;
    markdown += `**Last Updated:** ${updatedAt.toLocaleString()}\n\n`;
    
    // Executive Summary
    markdown += `## Executive Summary\n\n`;
    markdown += `This threat model identifies ${threats.length} potential security threats across ${nodes.length} system components with ${edges.length} data flows.\n\n`;
    
    const highRiskThreats = threats.filter(t => t.severity === "High" || t.severity === "Critical").length;
    if (highRiskThreats > 0) {
      markdown += `⚠️ **${highRiskThreats} high-risk threats** require immediate attention.\n\n`;
    }

    // Project Context
    if (projectDetails) {
      markdown += `## Project Context\n\n`;
      
      if (projectDetails.userStory) {
        markdown += `### User Story\n${projectDetails.userStory}\n\n`;
      }
      
      if (projectDetails.architectureOverview) {
        markdown += `### Architecture Overview\n${projectDetails.architectureOverview}\n\n`;
      }
      
      if (projectDetails.scope) {
        markdown += `### Assessment Scope\n${projectDetails.scope}\n\n`;
      }
      
      if (projectDetails.objectives && projectDetails.objectives.length > 0) {
        markdown += `### Security Objectives\n`;
        projectDetails.objectives.forEach(obj => {
          markdown += `- ${obj}\n`;
        });
        markdown += `\n`;
      }
      
      if (projectDetails.jiraLink || projectDetails.confluenceLink) {
        markdown += `### References\n`;
        if (projectDetails.jiraLink) markdown += `- **JIRA:** ${projectDetails.jiraLink}\n`;
        if (projectDetails.confluenceLink) markdown += `- **Confluence:** ${projectDetails.confluenceLink}\n`;
        markdown += `\n`;
      }
    }

    // Stakeholders
    if (stakeholders && stakeholders.length > 0) {
      markdown += `## Stakeholders\n\n`;
      stakeholders.forEach(stakeholder => {
        markdown += `- **${stakeholder.name}** (${stakeholder.role})`;
        if (stakeholder.email) markdown += ` - ${stakeholder.email}`;
        if (stakeholder.department) markdown += ` - ${stakeholder.department}`;
        markdown += `\n`;
      });
      markdown += `\n`;
    }

    // Business Context
    if (businessContext) {
      markdown += `## Business Context\n\n`;
      
      if (businessContext.businessImpact) {
        markdown += `### Business Impact\n${businessContext.businessImpact}\n\n`;
      }
      
      if (businessContext.criticalAssets && businessContext.criticalAssets.length > 0) {
        markdown += `### Critical Assets\n`;
        businessContext.criticalAssets.forEach(asset => {
          markdown += `- ${asset}\n`;
        });
        markdown += `\n`;
      }
    }

    // Compliance Requirements
    if (complianceRequirements && complianceRequirements.length > 0) {
      markdown += `## Compliance Requirements\n\n`;
      complianceRequirements.forEach(compliance => {
        markdown += `- **${compliance.standard}** - ${compliance.applicable ? 'Applicable' : 'Not Applicable'}`;
        if (compliance.notes) markdown += ` - ${compliance.notes}`;
        markdown += `\n`;
      });
      markdown += `\n`;
    }
    
    markdown += `## System Architecture\n\n`;
    
    markdown += `### Components (${nodes.length})\n\n`;
    nodes.forEach(node => {
      markdown += `- **${node.data.label}** (${node.type}): ${node.data.description || 'No description'}\n`;
    });
    
    if (edges.length > 0) {
      markdown += `\n### Data Flows (${edges.length})\n\n`;
      edges.forEach(edge => {
        const sourceNode = nodes.find(n => n.id === edge.source)?.data.label || edge.source;
        const targetNode = nodes.find(n => n.id === edge.target)?.data.label || edge.target;
        markdown += `- **${edge.data?.label || 'Data Flow'}**: ${sourceNode} → ${targetNode}`;
        if (edge.data?.protocol) markdown += ` (${edge.data.protocol})`;
        if (edge.data?.encrypted === false) markdown += ` ⚠️ Unencrypted`;
        if (edge.data?.inScope === false) markdown += ` [Out of Scope]`;
        markdown += `\n`;
        if (edge.data?.description) markdown += `  - ${edge.data.description}\n`;
      });
    }
    
    markdown += `\n## Threat Analysis\n\n`;
    if (threats.length === 0) {
      markdown += `No threats identified.\n\n`;
    } else {
      threats.forEach((threat, index) => {
        markdown += `### ${index + 1}. ${threat.title}\n\n`;
        markdown += `**STRIDE Category:** ${threat.stride}\n`;
        markdown += `**Severity:** ${threat.severity}\n`;
        markdown += `**Description:** ${threat.description}\n\n`;
        
        if (threat.affectedNodes.length > 0) {
          markdown += `**Affected Components:**\n`;
          threat.affectedNodes.forEach(nodeId => {
            markdown += `- ${nodeId}\n`;
          });
          markdown += `\n`;
        }
        
        markdown += `**Mitigations:**\n`;
        threat.mitigations.forEach(mitigation => {
          markdown += `- ${mitigation}\n`;
        });
        markdown += `\n`;
      });
    }
    
    markdown += `## Risk Assessment\n\n`;
    if (riskAssessments.length === 0) {
      markdown += `No risk assessments completed.\n\n`;
    } else {
      riskAssessments.forEach(assessment => {
        const threat = threats.find(t => t.id === assessment.threatId);
        markdown += `### ${threat?.title || 'Unknown Threat'}\n\n`;
        markdown += `**Overall Risk Score:** ${assessment.overallRisk}/10\n`;
        markdown += `**Priority:** ${assessment.priority}\n`;
        markdown += `**Methodology:** ${assessment.methodology}\n`;
        
        if (assessment.dreadScores) {
          markdown += `\n**DREAD Scores:**\n`;
          markdown += `- Damage: ${assessment.dreadScores.damage}/10\n`;
          markdown += `- Reproducibility: ${assessment.dreadScores.reproducibility}/10\n`;
          markdown += `- Exploitability: ${assessment.dreadScores.exploitability}/10\n`;
          markdown += `- Affected Users: ${assessment.dreadScores.affectedUsers}/10\n`;
          markdown += `- Discoverability: ${assessment.dreadScores.discoverability}/10\n`;
        }
        
        if (assessment.notes) {
          markdown += `\n**Notes:** ${assessment.notes}\n`;
        }
        markdown += `\n`;
      });
    }
    
    markdown += `---\n\n`;
    markdown += `*Report generated by Threat Modeling Assistant*\n`;
    
    return markdown;
  };

  const exportMarkdown = () => {
    const markdown = generateMarkdownReport();
    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${threatModel.name.replace(/\s+/g, '_')}_threat_model.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    toast({
      title: "Markdown Export Complete",
      description: "Threat model report downloaded as Markdown file",
    });
  };

  const exportThreatDragon = () => {
    try {
      const tdModel = ThreatDragonConverter.toThreatDragonModel(threatModel);
      const blob = new Blob([JSON.stringify(tdModel, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${threatModel.name.replace(/\s+/g, '_')}_threat_dragon.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Threat Dragon Export Complete",
        description: "Threat model exported in Threat Dragon JSON format",
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Error generating Threat Dragon JSON",
        variant: "destructive",
      });
    }
  };

  const exportPDF = async () => {
    setIsExporting(true);
    
    try {
      const pdf = new jsPDF();
      const pageWidth = pdf.internal.pageSize.width;
      const pageHeight = pdf.internal.pageSize.height;
      let yPosition = 30;
      const margin = 20;
      const maxWidth = pageWidth - 2 * margin;
      
      // Cover Page
      pdf.setFontSize(24);
      pdf.setFont("helvetica", "bold");
      pdf.text("THREAT MODEL REPORT", pageWidth / 2, 80, { align: 'center' });
      
      pdf.setFontSize(18);
      pdf.setFont("helvetica", "normal");
      pdf.text(threatModel.name, pageWidth / 2, 100, { align: 'center' });
      
      pdf.setFontSize(12);
      pdf.text(`Generated: ${new Date().toLocaleDateString()}`, pageWidth / 2, 120, { align: 'center' });
      
      // Add classification stamp
      pdf.setFontSize(10);
      pdf.setTextColor(255, 0, 0);
      pdf.text("CONFIDENTIAL", pageWidth / 2, 250, { align: 'center' });
      pdf.setTextColor(0, 0, 0);
      
      // Executive Summary Page
      pdf.addPage();
      yPosition = 30;
      
      pdf.setFontSize(16);
      pdf.setFont("helvetica", "bold");
      pdf.text("Executive Summary", margin, yPosition);
      yPosition += 20;
      
      pdf.setFontSize(11);
      pdf.setFont("helvetica", "normal");
      
      const execSummary = [
        `This threat model assessment identifies ${threatModel.threats.length} potential security threats`,
        `across ${threatModel.nodes.length} system components and ${threatModel.edges.length} data flows.`,
        "",
        `Risk Distribution:`,
        `• High/Critical: ${threatModel.threats.filter(t => t.severity === "High" || t.severity === "Critical").length} threats`,
        `• Medium: ${threatModel.threats.filter(t => t.severity === "Medium").length} threats`,
        `• Low: ${threatModel.threats.filter(t => t.severity === "Low").length} threats`,
        "",
        `Assessment completed: ${threatModel.updatedAt.toLocaleDateString()}`,
      ];
      
      execSummary.forEach(line => {
        if (yPosition > pageHeight - 30) {
          pdf.addPage();
          yPosition = 30;
        }
        pdf.text(line, margin, yPosition);
        yPosition += 15;
      });
      
      // System Architecture
      pdf.addPage();
      yPosition = 30;
      
      pdf.setFontSize(16);
      pdf.setFont("helvetica", "bold");
      pdf.text("System Architecture", margin, yPosition);
      yPosition += 20;
      
      pdf.setFontSize(12);
      pdf.setFont("helvetica", "bold");
      pdf.text(`Components (${threatModel.nodes.length})`, margin, yPosition);
      yPosition += 15;
      
      pdf.setFontSize(10);
      pdf.setFont("helvetica", "normal");
      
      threatModel.nodes.forEach(node => {
        if (yPosition > pageHeight - 30) {
          pdf.addPage();
          yPosition = 30;
        }
        pdf.text(`• ${node.data.label} (${node.type})`, margin + 5, yPosition);
        yPosition += 12;
        if (node.data.description) {
          pdf.text(`  ${node.data.description}`, margin + 10, yPosition);
          yPosition += 12;
        }
      });
      
      // Threat Analysis
      pdf.addPage();
      yPosition = 30;
      
      pdf.setFontSize(16);
      pdf.setFont("helvetica", "bold");
      pdf.text("Threat Analysis", margin, yPosition);
      yPosition += 20;
      
      threatModel.threats.forEach((threat, index) => {
        if (yPosition > pageHeight - 80) {
          pdf.addPage();
          yPosition = 30;
        }
        
        pdf.setFontSize(12);
        pdf.setFont("helvetica", "bold");
        pdf.text(`${index + 1}. ${threat.title}`, margin, yPosition);
        yPosition += 15;
        
        pdf.setFontSize(10);
        pdf.setFont("helvetica", "normal");
        
        pdf.text(`STRIDE: ${threat.stride}`, margin + 5, yPosition);
        pdf.text(`Severity: ${threat.severity}`, margin + 100, yPosition);
        yPosition += 12;
        
        const descLines = pdf.splitTextToSize(threat.description, maxWidth - 10);
        descLines.forEach((line: string) => {
          pdf.text(line, margin + 5, yPosition);
          yPosition += 10;
        });
        
        yPosition += 5;
        
        if (threat.mitigations.length > 0) {
          pdf.text("Mitigations:", margin + 5, yPosition);
          yPosition += 10;
          threat.mitigations.forEach(mitigation => {
            const mitLines = pdf.splitTextToSize(`• ${mitigation}`, maxWidth - 15);
            mitLines.forEach((line: string) => {
              pdf.text(line, margin + 10, yPosition);
              yPosition += 10;
            });
          });
        }
        
        yPosition += 10;
      });
      
      // Footer on all pages
      const totalPages = pdf.internal.pages.length - 1;
      for (let i = 1; i <= totalPages; i++) {
        pdf.setPage(i);
        pdf.setFontSize(8);
        pdf.text(`Page ${i} of ${totalPages}`, pageWidth - 30, pageHeight - 10);
        pdf.text("Confidential - Threat Model Report", margin, pageHeight - 10);
      }
      
      pdf.save(`${threatModel.name.replace(/\s+/g, '_')}_threat_model.pdf`);
      
      toast({
        title: "Professional PDF Generated",
        description: "Comprehensive threat model report downloaded",
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Error generating PDF report",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const reportStats = {
    components: threatModel.nodes.length,
    threats: threatModel.threats.length,
    highRiskThreats: threatModel.riskAssessments.filter(r => r.priority === "High" || r.priority === "Critical").length,
    assessments: threatModel.riskAssessments.length
  };

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <FileDown className="w-5 h-5 text-accent" />
              <h2 className="text-lg font-semibold">Export Report</h2>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Generate comprehensive threat model documentation
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setProjectDetailsOpen(true)}
            className="gap-2"
          >
            <Settings className="w-4 h-4" />
            Project Details
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-6">
          <Card className="bg-gradient-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Report Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">{reportStats.components}</div>
                  <div className="text-xs text-muted-foreground">Components</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-threat-medium">{reportStats.threats}</div>
                  <div className="text-xs text-muted-foreground">Threats</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-threat-high">{reportStats.highRiskThreats}</div>
                  <div className="text-xs text-muted-foreground">High Risk</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-accent">{reportStats.assessments}</div>
                  <div className="text-xs text-muted-foreground">Assessments</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-3">
            <h3 className="text-sm font-medium">Export Options</h3>
            
            <Button 
              onClick={exportMarkdown}
              variant="outline"
              className="w-full justify-start gap-3"
            >
              <FileText className="w-4 h-4" />
              <div className="text-left">
                <div className="font-medium">Markdown Report</div>
                <div className="text-xs text-muted-foreground">Human-readable format for documentation</div>
              </div>
            </Button>

            <Button 
              onClick={exportPDF}
              variant="outline"
              className="w-full justify-start gap-3"
              disabled={isExporting}
            >
              <Download className="w-4 h-4" />
              <div className="text-left">
                <div className="font-medium">
                  {isExporting ? "Generating PDF..." : "PDF Report"}
                </div>
                <div className="text-xs text-muted-foreground">Professional format for stakeholders</div>
              </div>
            </Button>

            <Button 
              onClick={exportThreatDragon}
              variant="outline"
              className="w-full justify-start gap-3"
            >
              <Code className="w-4 h-4" />
              <div className="text-left">
                <div className="font-medium">Threat Dragon JSON</div>
                <div className="text-xs text-muted-foreground">Compatible with Threat Dragon tool</div>
              </div>
            </Button>
          </div>

          <Card className="border-muted">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Report Contents</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span>Executive Summary</span>
                  <Badge variant="outline" className="text-xs">✓</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span>System Architecture</span>
                  <Badge variant="outline" className="text-xs">
                    {reportStats.components > 0 ? "✓" : "⚠️"}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span>STRIDE Threat Analysis</span>
                  <Badge variant="outline" className="text-xs">
                    {reportStats.threats > 0 ? "✓" : "⚠️"}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span>DREAD Risk Assessments</span>
                  <Badge variant="outline" className="text-xs">
                    {reportStats.assessments > 0 ? "✓" : "⚠️"}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span>Mitigation Recommendations</span>
                  <Badge variant="outline" className="text-xs">✓</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {(reportStats.components === 0 || reportStats.threats === 0) && (
            <Card className="border-threat-medium/30 bg-threat-medium/5">
              <CardContent className="pt-4">
                <div className="flex items-start gap-2">
                  <FileText className="w-4 h-4 text-threat-medium mt-0.5" />
                  <div className="text-sm">
                    <div className="font-medium">Incomplete Analysis</div>
                    <div className="text-muted-foreground text-xs mt-1">
                      {reportStats.components === 0 && "Add components to your diagram. "}
                      {reportStats.threats === 0 && "Run threat analysis to identify security risks."}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </ScrollArea>

      <ProjectDetailsDialog
        open={projectDetailsOpen}
        onOpenChange={setProjectDetailsOpen}
        projectDetails={threatModel.projectDetails}
        stakeholders={threatModel.stakeholders}
        complianceRequirements={threatModel.complianceRequirements}
        businessContext={threatModel.businessContext}
        onSave={(data) => {
          onUpdateThreatModel({
            ...data,
            updatedAt: new Date(),
          });
          toast({
            title: "Project Details Updated",
            description: "Project information has been saved successfully",
          });
        }}
      />
    </div>
  );
};