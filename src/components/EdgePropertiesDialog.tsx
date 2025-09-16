import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DiagramEdge } from '@/types/threat-model';
import { Lock, Globe, Database } from 'lucide-react';

interface EdgePropertiesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  edge: DiagramEdge | null;
  onSave: (edge: DiagramEdge) => void;
}

export const EdgePropertiesDialog: React.FC<EdgePropertiesDialogProps> = ({
  open,
  onOpenChange,
  edge,
  onSave,
}) => {
  const [formData, setFormData] = useState(() => ({
    label: edge?.data?.label || '',
    apiEndpoint: edge?.data?.apiEndpoint || '',
    protocol: edge?.data?.protocol || 'HTTPS',
    encrypted: edge?.data?.encrypted ?? true,
    inScope: edge?.data?.inScope ?? true,
    description: edge?.data?.description || '',
    dataClassification: edge?.data?.dataClassification || 'Internal',
  }));

  const handleSave = () => {
    if (!edge) return;

    const updatedEdge: DiagramEdge = {
      ...edge,
      data: {
        ...edge.data,
        ...formData,
      },
    };

    onSave(updatedEdge);
    onOpenChange(false);
  };

  const protocols = [
    'HTTPS', 'HTTP', 'gRPC', 'GraphQL', 'WebSocket', 'TCP', 'UDP', 'MQTT', 'AMQP'
  ];

  const dataClassifications = [
    { value: 'Public', icon: Globe, color: 'text-green-500' },
    { value: 'Internal', icon: Database, color: 'text-blue-500' },
    { value: 'Confidential', icon: Lock, color: 'text-yellow-500' },
    { value: 'Restricted', icon: Lock, color: 'text-red-500' },
  ];

  if (!edge) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Database className="w-5 h-5 text-primary" />
            Data Flow Properties
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="label">Flow Name</Label>
                  <Input
                    id="label"
                    value={formData.label}
                    onChange={(e) => setFormData(prev => ({ ...prev, label: e.target.value }))}
                    placeholder="e.g., User Authentication"
                  />
                </div>
                <div>
                  <Label htmlFor="apiEndpoint">API Endpoint</Label>
                  <Input
                    id="apiEndpoint"
                    value={formData.apiEndpoint}
                    onChange={(e) => setFormData(prev => ({ ...prev, apiEndpoint: e.target.value }))}
                    placeholder="e.g., /api/auth/login"
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe the purpose and nature of this data flow..."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Technical Details */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Technical Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="protocol">Protocol</Label>
                  <Select value={formData.protocol} onValueChange={(value) => setFormData(prev => ({ ...prev, protocol: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {protocols.map((protocol) => (
                        <SelectItem key={protocol} value={protocol}>
                          {protocol}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="dataClassification">Data Classification</Label>
                  <Select 
                    value={formData.dataClassification} 
                    onValueChange={(value) => setFormData(prev => ({ 
                      ...prev, 
                      dataClassification: value as any 
                    }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {dataClassifications.map((classification) => {
                        const Icon = classification.icon;
                        return (
                          <SelectItem key={classification.value} value={classification.value}>
                            <div className="flex items-center gap-2">
                              <Icon className={`w-4 h-4 ${classification.color}`} />
                              {classification.value}
                            </div>
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Security & Scope */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Security & Scope</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-medium">Encrypted</Label>
                  <p className="text-xs text-muted-foreground">
                    Is this data flow encrypted in transit?
                  </p>
                </div>
                <Switch
                  checked={formData.encrypted}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, encrypted: checked }))}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-medium">In Scope</Label>
                  <p className="text-xs text-muted-foreground">
                    Is this flow within the assessment scope?
                  </p>
                </div>
                <Switch
                  checked={formData.inScope}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, inScope: checked }))}
                />
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} className="bg-gradient-primary">
              Save Properties
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};