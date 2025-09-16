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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ProjectDetails, Stakeholder, ComplianceRequirement, BusinessContext } from '@/types/threat-model';
import { Plus, X, User, Shield, Building, Link } from 'lucide-react';

interface ProjectDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectDetails?: ProjectDetails;
  stakeholders?: Stakeholder[];
  complianceRequirements?: ComplianceRequirement[];
  businessContext?: BusinessContext;
  onSave: (data: {
    projectDetails?: ProjectDetails;
    stakeholders?: Stakeholder[];
    complianceRequirements?: ComplianceRequirement[];
    businessContext?: BusinessContext;
  }) => void;
}

export const ProjectDetailsDialog: React.FC<ProjectDetailsDialogProps> = ({
  open,
  onOpenChange,
  projectDetails,
  stakeholders = [],
  complianceRequirements = [],
  businessContext,
  onSave,
}) => {
  const [formData, setFormData] = useState({
    projectDetails: {
      userStory: projectDetails?.userStory || '',
      architectureOverview: projectDetails?.architectureOverview || '',
      scope: projectDetails?.scope || '',
      objectives: projectDetails?.objectives || [],
      assumptions: projectDetails?.assumptions || [],
      jiraLink: projectDetails?.jiraLink || '',
      confluenceLink: projectDetails?.confluenceLink || '',
      externalReferences: projectDetails?.externalReferences || [],
    },
    stakeholders: [...stakeholders],
    complianceRequirements: [...complianceRequirements],
    businessContext: {
      businessImpact: businessContext?.businessImpact || '',
      criticalAssets: businessContext?.criticalAssets || [],
      dataClassification: businessContext?.dataClassification || '',
    },
  });

  const [newObjective, setNewObjective] = useState('');
  const [newAssumption, setNewAssumption] = useState('');
  const [newReference, setNewReference] = useState('');
  const [newAsset, setNewAsset] = useState('');

  const addArrayItem = (arrayName: string, value: string, setter: (value: string) => void) => {
    if (value.trim()) {
      setFormData(prev => ({
        ...prev,
        projectDetails: {
          ...prev.projectDetails,
          [arrayName]: [...(prev.projectDetails[arrayName as keyof typeof prev.projectDetails] as string[]), value.trim()],
        },
      }));
      setter('');
    }
  };

  const removeArrayItem = (arrayName: string, index: number) => {
    setFormData(prev => ({
      ...prev,
      projectDetails: {
        ...prev.projectDetails,
        [arrayName]: (prev.projectDetails[arrayName as keyof typeof prev.projectDetails] as string[]).filter((_, i) => i !== index),
      },
    }));
  };

  const addCriticalAsset = () => {
    if (newAsset.trim()) {
      setFormData(prev => ({
        ...prev,
        businessContext: {
          ...prev.businessContext,
          criticalAssets: [...prev.businessContext.criticalAssets, newAsset.trim()],
        },
      }));
      setNewAsset('');
    }
  };

  const removeCriticalAsset = (index: number) => {
    setFormData(prev => ({
      ...prev,
      businessContext: {
        ...prev.businessContext,
        criticalAssets: prev.businessContext.criticalAssets.filter((_, i) => i !== index),
      },
    }));
  };

  const addStakeholder = () => {
    setFormData(prev => ({
      ...prev,
      stakeholders: [
        ...prev.stakeholders,
        { name: '', role: '', email: '', department: '' }
      ],
    }));
  };

  const updateStakeholder = (index: number, field: keyof Stakeholder, value: string) => {
    setFormData(prev => ({
      ...prev,
      stakeholders: prev.stakeholders.map((stakeholder, i) =>
        i === index ? { ...stakeholder, [field]: value } : stakeholder
      ),
    }));
  };

  const removeStakeholder = (index: number) => {
    setFormData(prev => ({
      ...prev,
      stakeholders: prev.stakeholders.filter((_, i) => i !== index),
    }));
  };

  const commonCompliances = [
    'GDPR', 'SOX', 'PCI-DSS', 'HIPAA', 'ISO 27001', 'NIST', 'SOC 2', 'FISMA'
  ];

  const addCompliance = (standard: string) => {
    if (!formData.complianceRequirements.find(c => c.standard === standard)) {
      setFormData(prev => ({
        ...prev,
        complianceRequirements: [
          ...prev.complianceRequirements,
          { standard, applicable: true, notes: '' }
        ],
      }));
    }
  };

  const updateCompliance = (index: number, field: keyof ComplianceRequirement, value: any) => {
    setFormData(prev => ({
      ...prev,
      complianceRequirements: prev.complianceRequirements.map((compliance, i) =>
        i === index ? { ...compliance, [field]: value } : compliance
      ),
    }));
  };

  const removeCompliance = (index: number) => {
    setFormData(prev => ({
      ...prev,
      complianceRequirements: prev.complianceRequirements.filter((_, i) => i !== index),
    }));
  };

  const handleSave = () => {
    onSave(formData);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building className="w-5 h-5 text-primary" />
            Project Details & Context
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Project Information */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Building className="w-4 h-4" />
                Project Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="userStory">User Story</Label>
                <Textarea
                  id="userStory"
                  value={formData.projectDetails.userStory}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    projectDetails: { ...prev.projectDetails, userStory: e.target.value }
                  }))}
                  placeholder="As a [user], I want [goal] so that [benefit]..."
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="architectureOverview">Architecture Overview</Label>
                <Textarea
                  id="architectureOverview"
                  value={formData.projectDetails.architectureOverview}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    projectDetails: { ...prev.projectDetails, architectureOverview: e.target.value }
                  }))}
                  placeholder="High-level description of the system architecture..."
                  rows={4}
                />
              </div>

              <div>
                <Label htmlFor="scope">Assessment Scope</Label>
                <Textarea
                  id="scope"
                  value={formData.projectDetails.scope}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    projectDetails: { ...prev.projectDetails, scope: e.target.value }
                  }))}
                  placeholder="Define what is included and excluded from this threat model..."
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="jiraLink">JIRA Link</Label>
                  <Input
                    id="jiraLink"
                    value={formData.projectDetails.jiraLink}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      projectDetails: { ...prev.projectDetails, jiraLink: e.target.value }
                    }))}
                    placeholder="https://company.atlassian.net/browse/..."
                  />
                </div>
                <div>
                  <Label htmlFor="confluenceLink">Confluence Link</Label>
                  <Input
                    id="confluenceLink"
                    value={formData.projectDetails.confluenceLink}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      projectDetails: { ...prev.projectDetails, confluenceLink: e.target.value }
                    }))}
                    placeholder="https://company.atlassian.net/wiki/..."
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Objectives */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Security Objectives</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex gap-2">
                <Input
                  value={newObjective}
                  onChange={(e) => setNewObjective(e.target.value)}
                  placeholder="Add security objective..."
                  onKeyPress={(e) => e.key === 'Enter' && addArrayItem('objectives', newObjective, setNewObjective)}
                />
                <Button onClick={() => addArrayItem('objectives', newObjective, setNewObjective)} size="sm">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.projectDetails.objectives.map((objective, index) => (
                  <Badge key={index} variant="secondary" className="gap-1">
                    {objective}
                    <X 
                      className="w-3 h-3 cursor-pointer" 
                      onClick={() => removeArrayItem('objectives', index)}
                    />
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Stakeholders */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <User className="w-4 h-4" />
                Stakeholders
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button onClick={addStakeholder} variant="outline" size="sm">
                <Plus className="w-4 h-4 mr-2" />
                Add Stakeholder
              </Button>
              
              {formData.stakeholders.map((stakeholder, index) => (
                <div key={index} className="grid grid-cols-4 gap-2 p-3 border rounded-lg">
                  <Input
                    placeholder="Name"
                    value={stakeholder.name}
                    onChange={(e) => updateStakeholder(index, 'name', e.target.value)}
                  />
                  <Input
                    placeholder="Role"
                    value={stakeholder.role}
                    onChange={(e) => updateStakeholder(index, 'role', e.target.value)}
                  />
                  <Input
                    placeholder="Email"
                    value={stakeholder.email || ''}
                    onChange={(e) => updateStakeholder(index, 'email', e.target.value)}
                  />
                  <div className="flex gap-2">
                    <Input
                      placeholder="Department"
                      value={stakeholder.department || ''}
                      onChange={(e) => updateStakeholder(index, 'department', e.target.value)}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeStakeholder(index)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Compliance Requirements */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Shield className="w-4 h-4" />
                Compliance Requirements
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {commonCompliances.map((standard) => (
                  <Button
                    key={standard}
                    variant="outline"
                    size="sm"
                    onClick={() => addCompliance(standard)}
                    disabled={formData.complianceRequirements.some(c => c.standard === standard)}
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    {standard}
                  </Button>
                ))}
              </div>
              
              {formData.complianceRequirements.map((compliance, index) => (
                <div key={index} className="p-3 border rounded-lg space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge variant="outline">{compliance.standard}</Badge>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeCompliance(index)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                  <Input
                    placeholder="Notes (optional)"
                    value={compliance.notes || ''}
                    onChange={(e) => updateCompliance(index, 'notes', e.target.value)}
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Business Context */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Business Context</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="businessImpact">Business Impact</Label>
                <Textarea
                  id="businessImpact"
                  value={formData.businessContext.businessImpact}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    businessContext: { ...prev.businessContext, businessImpact: e.target.value }
                  }))}
                  placeholder="Describe the business impact of security incidents..."
                  rows={3}
                />
              </div>

              <div>
                <Label>Critical Assets</Label>
                <div className="flex gap-2 mt-1">
                  <Input
                    value={newAsset}
                    onChange={(e) => setNewAsset(e.target.value)}
                    placeholder="Add critical asset..."
                    onKeyPress={(e) => e.key === 'Enter' && addCriticalAsset()}
                  />
                  <Button onClick={addCriticalAsset} size="sm">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.businessContext.criticalAssets.map((asset, index) => (
                    <Badge key={index} variant="secondary" className="gap-1">
                      {asset}
                      <X 
                        className="w-3 h-3 cursor-pointer" 
                        onClick={() => removeCriticalAsset(index)}
                      />
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} className="bg-gradient-primary">
              Save Project Details
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};