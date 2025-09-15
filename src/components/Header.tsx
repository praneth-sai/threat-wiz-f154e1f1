import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Shield, Edit3, Save } from "lucide-react";
import { ImportDialog } from "@/components/ImportDialog";
import { ThreatModel } from "@/types/threat-model";

interface HeaderProps {
  modelName: string;
  onModelNameChange: (name: string) => void;
  onImport: (model: ThreatModel) => void;
}

export const Header = ({ modelName, onModelNameChange, onImport }: HeaderProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [tempName, setTempName] = useState(modelName);

  const handleSave = () => {
    onModelNameChange(tempName);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setTempName(modelName);
    setIsEditing(false);
  };

  return (
    <header className="h-16 bg-card border-b border-border flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Shield className="w-8 h-8 text-primary" />
          <span className="text-xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            Threat Modeling Assistant
          </span>
        </div>
        
        <div className="h-6 w-px bg-border" />
        
        <div className="flex items-center gap-2">
          {isEditing ? (
            <div className="flex items-center gap-2">
              <Input
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                className="w-64"
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSave();
                  if (e.key === "Escape") handleCancel();
                }}
                autoFocus
              />
              <Button size="sm" onClick={handleSave}>
                <Save className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-lg font-semibold text-foreground">{modelName}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsEditing(true)}
              >
                <Edit3 className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="text-sm text-muted-foreground">
          Professional Threat Modeling Tool
        </div>
        
        <div className="flex items-center gap-3">
          <ImportDialog onImport={onImport} />
        </div>
      </div>
    </header>
  );
};