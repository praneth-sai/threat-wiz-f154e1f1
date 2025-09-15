import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, X } from "lucide-react";
import { ThreatSuggestion, StrideCategory } from "@/types/threat-model";
import { useToast } from "@/hooks/use-toast";

interface AddThreatDialogProps {
  onAddThreat: (threat: ThreatSuggestion) => void;
  availableNodes: Array<{ id: string; label: string }>;
}

export const AddThreatDialog = ({ onAddThreat, availableNodes }: AddThreatDialogProps) => {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [stride, setStride] = useState<StrideCategory>("Spoofing");
  const [severity, setSeverity] = useState<"Low" | "Medium" | "High" | "Critical">("Medium");
  const [affectedNodes, setAffectedNodes] = useState<string[]>([]);
  const [mitigations, setMitigations] = useState<string[]>([""]);

  const strideOptions: StrideCategory[] = [
    "Spoofing", "Tampering", "Repudiation", 
    "Information Disclosure", "Denial of Service", "Elevation of Privilege"
  ];

  const handleAddMitigation = () => {
    setMitigations([...mitigations, ""]);
  };

  const handleRemoveMitigation = (index: number) => {
    setMitigations(mitigations.filter((_, i) => i !== index));
  };

  const handleMitigationChange = (index: number, value: string) => {
    const updated = [...mitigations];
    updated[index] = value;
    setMitigations(updated);
  };

  const toggleAffectedNode = (nodeId: string) => {
    setAffectedNodes(prev => 
      prev.includes(nodeId) 
        ? prev.filter(id => id !== nodeId)
        : [...prev, nodeId]
    );
  };

  const handleSubmit = () => {
    if (!title.trim() || !description.trim()) {
      toast({
        title: "Missing Information",
        description: "Please fill in title and description",
        variant: "destructive"
      });
      return;
    }

    const threat: ThreatSuggestion = {
      id: `custom-threat-${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      stride,
      severity,
      affectedNodes,
      mitigations: mitigations.filter(m => m.trim()).map(m => m.trim())
    };

    onAddThreat(threat);
    
    toast({
      title: "Threat Added",
      description: `"${title}" has been added to the threat analysis`,
    });

    // Reset form
    setTitle("");
    setDescription("");
    setStride("Spoofing");
    setSeverity("Medium");
    setAffectedNodes([]);
    setMitigations([""]);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Plus className="w-4 h-4" />
          Add Custom Threat
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Custom Threat</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="title">Threat Title</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Cross-Site Scripting Attack"
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="severity">Severity</Label>
              <Select value={severity} onValueChange={(value: any) => setSeverity(value)}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Low">Low</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                  <SelectItem value="Critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="stride">STRIDE Category</Label>
            <Select value={stride} onValueChange={(value: any) => setStride(value)}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {strideOptions.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the threat scenario and potential impact..."
              className="mt-1"
              rows={3}
            />
          </div>

          {availableNodes.length > 0 && (
            <div>
              <Label>Affected Components</Label>
              <div className="mt-2 flex flex-wrap gap-2">
                {availableNodes.map((node) => (
                  <Badge
                    key={node.id}
                    variant={affectedNodes.includes(node.id) ? "default" : "outline"}
                    className="cursor-pointer"
                    onClick={() => toggleAffectedNode(node.id)}
                  >
                    {node.label}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-2">
              <Label>Mitigations</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddMitigation}
                className="gap-1"
              >
                <Plus className="w-3 h-3" />
                Add
              </Button>
            </div>
            <div className="space-y-2">
              {mitigations.map((mitigation, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    value={mitigation}
                    onChange={(e) => handleMitigationChange(index, e.target.value)}
                    placeholder="e.g., Input validation and sanitization"
                  />
                  {mitigations.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveMitigation(index)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} className="bg-gradient-primary">
              Add Threat
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};