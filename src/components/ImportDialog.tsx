import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Upload, FileText, AlertCircle } from "lucide-react";
import { ThreatModel } from "@/types/threat-model";
import { ThreatDragonModel } from "@/types/threat-dragon";
import { ThreatDragonConverter } from "@/lib/threatDragonConverter";
import { useToast } from "@/hooks/use-toast";

interface ImportDialogProps {
  onImport: (model: ThreatModel) => void;
}

export const ImportDialog = ({ onImport }: ImportDialogProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.type !== "application/json" && !selectedFile.name.endsWith(".json")) {
        setError("Please select a valid JSON file");
        return;
      }
      setFile(selectedFile);
      setError("");
    }
  };

  const handleImport = async () => {
    if (!file) {
      setError("Please select a file");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const fileContent = await file.text();
      const jsonData = JSON.parse(fileContent);
      
      // Validate if it's a Threat Dragon model
      if (!jsonData.version || !jsonData.diagrams) {
        throw new Error("Invalid Threat Dragon JSON format");
      }

      const threatDragonModel = jsonData as ThreatDragonModel;
      const convertedModel = ThreatDragonConverter.toThreatModel(threatDragonModel);
      
      onImport(convertedModel);
      setIsOpen(false);
      setFile(null);
      
      toast({
        title: "Import Successful",
        description: `Imported "${convertedModel.name}" with ${convertedModel.nodes.length} components and ${convertedModel.threats.length} threats`,
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to import file";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setFile(null);
    setError("");
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Upload className="w-4 h-4" />
          Import Threat Dragon
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Import Threat Dragon Model</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="file-input">Select Threat Dragon JSON File</Label>
            <div className="flex items-center gap-2">
              <Input
                id="file-input"
                type="file"
                accept=".json"
                onChange={handleFileChange}
                className="flex-1"
              />
              <FileText className="w-5 h-5 text-muted-foreground" />
            </div>
          </div>

          {file && (
            <div className="p-3 bg-muted rounded-lg">
              <p className="text-sm font-medium">{file.name}</p>
              <p className="text-xs text-muted-foreground">
                {(file.size / 1024).toFixed(1)} KB
              </p>
            </div>
          )}

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button 
              onClick={handleImport} 
              disabled={!file || isLoading}
              className="gap-2"
            >
              {isLoading ? "Importing..." : "Import"}
              <Upload className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};