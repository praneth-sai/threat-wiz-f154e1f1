import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Trash2, Save, Database, Settings, ExternalLink, Shield } from 'lucide-react';
import { DiagramNode } from '@/types/threat-model';

interface PropertiesPanelProps {
  selectedNode?: DiagramNode;
  onSave: (nodeData: Partial<DiagramNode>) => void;
  onDelete: (nodeId: string) => void;
}

export const PropertiesPanel: React.FC<PropertiesPanelProps> = ({
  selectedNode,
  onSave,
  onDelete
}) => {
  const [nodeData, setNodeData] = useState<Partial<DiagramNode>>({});

  useEffect(() => {
    if (selectedNode) {
      setNodeData({
        ...selectedNode,
        data: {
          ...selectedNode.data,
          metadata: selectedNode.data.metadata || {}
        }
      });
    }
  }, [selectedNode]);

  if (!selectedNode) {
    return (
      <Card className="m-4 bg-gradient-card border-border">
        <CardContent className="p-6 text-center">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-lg font-semibold mb-2">No Component Selected</h3>
          <p className="text-muted-foreground">
            Select a component on the canvas to view and edit its properties
          </p>
        </CardContent>
      </Card>
    );
  }

  const getNodeIcon = (type: string) => {
    switch (type) {
      case 'process': return <Settings className="w-5 h-5" />;
      case 'datastore': return <Database className="w-5 h-5" />;
      case 'external': return <ExternalLink className="w-5 h-5" />;
      case 'trust-boundary': return <Shield className="w-5 h-5" />;
      default: return <Settings className="w-5 h-5" />;
    }
  };

  const getNodeColor = (type: string) => {
    switch (type) {
      case 'process': return 'text-node-process';
      case 'datastore': return 'text-node-datastore';
      case 'external': return 'text-node-external';
      case 'trust-boundary': return 'text-node-boundary';
      default: return 'text-primary';
    }
  };

  const handleSave = () => {
    onSave(nodeData);
  };

  const handleDelete = () => {
    if (confirm(`Are you sure you want to delete "${nodeData.data?.label}"? This action cannot be undone.`)) {
      onDelete(selectedNode.id);
    }
  };

  const updateData = (updates: any) => {
    setNodeData(prev => ({
      ...prev,
      data: {
        ...prev.data,
        ...updates
      }
    }));
  };

  const updateMetadata = (key: string, value: any) => {
    setNodeData(prev => ({
      ...prev,
      data: {
        ...prev.data,
        metadata: {
          ...(prev.data?.metadata || {}),
          [key]: value
        }
      }
    }));
  };

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <Card className="bg-gradient-card border-border">
        <CardHeader className="pb-3">
          <CardTitle className={`flex items-center gap-2 ${getNodeColor(selectedNode.type)}`}>
            {getNodeIcon(selectedNode.type)}
            Component Properties
          </CardTitle>
          <CardDescription>
            <Badge variant="outline" className="text-xs">
              {selectedNode.type.toUpperCase()}
            </Badge>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={nodeData.data?.label || ''}
              onChange={(e) => updateData({ label: e.target.value })}
              placeholder="Component name"
              className="bg-input border-border"
            />
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={nodeData.data?.description || ''}
              onChange={(e) => updateData({ description: e.target.value })}
              placeholder="Describe this component's purpose and functionality"
              className="bg-input border-border resize-none"
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      {/* Type-specific properties */}
      {selectedNode.type === 'process' && (
        <Card className="bg-gradient-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Process Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="process-type">Process Type</Label>
              <Select 
                value={nodeData.data?.metadata?.processType || ''} 
                onValueChange={(value) => updateMetadata('processType', value)}
              >
                <SelectTrigger className="bg-input border-border">
                  <SelectValue placeholder="Select process type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="web-application">Web Application</SelectItem>
                  <SelectItem value="api-service">API Service</SelectItem>
                  <SelectItem value="background-service">Background Service</SelectItem>
                  <SelectItem value="microservice">Microservice</SelectItem>
                  <SelectItem value="lambda-function">Lambda Function</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="authenticated">Requires Authentication</Label>
              <Switch
                id="authenticated"
                checked={nodeData.data?.metadata?.authenticated || false}
                onCheckedChange={(checked) => updateMetadata('authenticated', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="has-logging">Has Logging</Label>
              <Switch
                id="has-logging"
                checked={nodeData.data?.metadata?.hasLogging || false}
                onCheckedChange={(checked) => updateMetadata('hasLogging', checked)}
              />
            </div>

            <div>
              <Label htmlFor="technology">Technology Stack</Label>
              <Input
                id="technology"
                value={nodeData.data?.metadata?.technology || ''}
                onChange={(e) => updateMetadata('technology', e.target.value)}
                placeholder="e.g., Node.js, Python, Java"
                className="bg-input border-border"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {selectedNode.type === 'datastore' && (
        <Card className="bg-gradient-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Datastore Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="db-type">Database Type</Label>
              <Select 
                value={nodeData.data?.metadata?.dbType || ''} 
                onValueChange={(value) => updateMetadata('dbType', value)}
              >
                <SelectTrigger className="bg-input border-border">
                  <SelectValue placeholder="Select database type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sql">SQL Database</SelectItem>
                  <SelectItem value="nosql">NoSQL Database</SelectItem>
                  <SelectItem value="cache">Cache</SelectItem>
                  <SelectItem value="file-system">File System</SelectItem>
                  <SelectItem value="object-storage">Object Storage</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="encrypted">Encrypted at Rest</Label>
              <Switch
                id="encrypted"
                checked={nodeData.data?.metadata?.encrypted || false}
                onCheckedChange={(checked) => updateMetadata('encrypted', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="backed-up">Backed Up</Label>
              <Switch
                id="backed-up"
                checked={nodeData.data?.metadata?.backedUp || false}
                onCheckedChange={(checked) => updateMetadata('backedUp', checked)}
              />
            </div>

            <div>
              <Label htmlFor="data-classification">Data Classification</Label>
              <Select 
                value={nodeData.data?.metadata?.dataClassification || ''} 
                onValueChange={(value) => updateMetadata('dataClassification', value)}
              >
                <SelectTrigger className="bg-input border-border">
                  <SelectValue placeholder="Select classification" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="public">Public</SelectItem>
                  <SelectItem value="internal">Internal</SelectItem>
                  <SelectItem value="confidential">Confidential</SelectItem>
                  <SelectItem value="restricted">Restricted</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="retention-period">Data Retention Period</Label>
              <Input
                id="retention-period"
                value={nodeData.data?.metadata?.retentionPeriod || ''}
                onChange={(e) => updateMetadata('retentionPeriod', e.target.value)}
                placeholder="e.g., 7 years, indefinite"
                className="bg-input border-border"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {selectedNode.type === 'external' && (
        <Card className="bg-gradient-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">External Entity Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="entity-type">Entity Type</Label>
              <Select 
                value={nodeData.data?.metadata?.entityType || ''} 
                onValueChange={(value) => updateMetadata('entityType', value)}
              >
                <SelectTrigger className="bg-input border-border">
                  <SelectValue placeholder="Select entity type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">User</SelectItem>
                  <SelectItem value="admin">Administrator</SelectItem>
                  <SelectItem value="third-party-service">Third-party Service</SelectItem>
                  <SelectItem value="external-system">External System</SelectItem>
                  <SelectItem value="attacker">Potential Attacker</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="trusted">Trusted Entity</Label>
              <Switch
                id="trusted"
                checked={nodeData.data?.metadata?.trusted || false}
                onCheckedChange={(checked) => updateMetadata('trusted', checked)}
              />
            </div>

            <div>
              <Label htmlFor="access-level">Access Level</Label>
              <Select 
                value={nodeData.data?.metadata?.accessLevel || ''} 
                onValueChange={(value) => updateMetadata('accessLevel', value)}
              >
                <SelectTrigger className="bg-input border-border">
                  <SelectValue placeholder="Select access level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="read-only">Read Only</SelectItem>
                  <SelectItem value="read-write">Read/Write</SelectItem>
                  <SelectItem value="admin">Administrative</SelectItem>
                  <SelectItem value="none">No Direct Access</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <div className="flex gap-2">
        <Button 
          onClick={handleSave}
          className="flex-1 bg-gradient-primary hover:shadow-cyber transition-all duration-300"
        >
          <Save className="w-4 h-4 mr-2" />
          Save Changes
        </Button>
        <Button 
          onClick={handleDelete}
          variant="outline"
          className="border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};