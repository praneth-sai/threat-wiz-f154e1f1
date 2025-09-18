import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, X, Calendar, Users, Tag, Shield } from 'lucide-react';
import { ProjectDetails, Stakeholder } from '@/types/threat-model';

interface ProjectDetailsPanelProps {
  projectDetails?: ProjectDetails;
  onSave: (details: ProjectDetails) => void;
}

export const ProjectDetailsPanel: React.FC<ProjectDetailsPanelProps> = ({
  projectDetails = {},
  onSave
}) => {
  const [details, setDetails] = useState<ProjectDetails>(projectDetails);
  const [newStakeholder, setNewStakeholder] = useState<Partial<Stakeholder>>({});
  const [newTag, setNewTag] = useState('');

  const handleAddStakeholder = () => {
    if (newStakeholder.name && newStakeholder.role) {
      const stakeholders = [...(details.stakeholders || []), newStakeholder as Stakeholder];
      setDetails({ ...details, stakeholders });
      setNewStakeholder({});
    }
  };

  const handleRemoveStakeholder = (index: number) => {
    const stakeholders = [...(details.stakeholders || [])];
    stakeholders.splice(index, 1);
    setDetails({ ...details, stakeholders });
  };

  const handleAddTag = () => {
    if (newTag && !details.tags?.includes(newTag)) {
      const tags = [...(details.tags || []), newTag];
      setDetails({ ...details, tags });
      setNewTag('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    const tags = (details.tags || []).filter(t => t !== tag);
    setDetails({ ...details, tags });
  };

  const handleSave = () => {
    onSave(details);
  };

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-3">
        <Shield className="w-8 h-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            Project Details
          </h1>
          <p className="text-muted-foreground">
            Define your threat model's scope, stakeholders, and metadata
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Basic Information */}
        <Card className="bg-gradient-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Basic Information
            </CardTitle>
            <CardDescription>
              Core project metadata and description
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="project-name">Project Name</Label>
              <Input
                id="project-name"
                value={details.name || ''}
                onChange={(e) => setDetails({ ...details, name: e.target.value })}
                placeholder="Enter project name"
                className="bg-input border-border"
              />
            </div>

            <div>
              <Label htmlFor="project-owner">Project Owner</Label>
              <Input
                id="project-owner"
                value={details.owner || ''}
                onChange={(e) => setDetails({ ...details, owner: e.target.value })}
                placeholder="Enter project owner"
                className="bg-input border-border"
              />
            </div>

            <div>
              <Label htmlFor="user-story">User Story</Label>
              <Textarea
                id="user-story"
                value={details.userStory || ''}
                onChange={(e) => setDetails({ ...details, userStory: e.target.value })}
                placeholder="Describe the user story or use case"
                className="bg-input border-border resize-none"
                rows={3}
              />
            </div>

            <div>
              <Label htmlFor="architecture-overview">Architecture Overview</Label>
              <Textarea
                id="architecture-overview"
                value={details.architectureOverview || ''}
                onChange={(e) => setDetails({ ...details, architectureOverview: e.target.value })}
                placeholder="High-level description of the system architecture"
                className="bg-input border-border resize-none"
                rows={4}
              />
            </div>

            <div>
              <Label htmlFor="confidentiality">Confidentiality Level</Label>
              <Select 
                value={details.confidentiality || ''} 
                onValueChange={(value) => setDetails({ ...details, confidentiality: value })}
              >
                <SelectTrigger className="bg-input border-border">
                  <SelectValue placeholder="Select confidentiality level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="public">Public</SelectItem>
                  <SelectItem value="internal">Internal</SelectItem>
                  <SelectItem value="confidential">Confidential</SelectItem>
                  <SelectItem value="restricted">Restricted</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Stakeholders */}
        <Card className="bg-gradient-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Stakeholders
            </CardTitle>
            <CardDescription>
              Team members and stakeholders involved in this project
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {details.stakeholders?.map((stakeholder, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
                <div>
                  <div className="font-medium">{stakeholder.name}</div>
                  <div className="text-sm text-muted-foreground">
                    {stakeholder.role} {stakeholder.department && `• ${stakeholder.department}`}
                  </div>
                  {stakeholder.email && (
                    <div className="text-xs text-muted-foreground">{stakeholder.email}</div>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemoveStakeholder(index)}
                  className="text-destructive hover:text-destructive"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ))}

            <div className="space-y-3 p-3 border border-border rounded-lg">
              <div className="grid grid-cols-2 gap-2">
                <Input
                  placeholder="Name"
                  value={newStakeholder.name || ''}
                  onChange={(e) => setNewStakeholder({ ...newStakeholder, name: e.target.value })}
                  className="bg-input border-border"
                />
                <Input
                  placeholder="Role"
                  value={newStakeholder.role || ''}
                  onChange={(e) => setNewStakeholder({ ...newStakeholder, role: e.target.value })}
                  className="bg-input border-border"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  placeholder="Email (optional)"
                  value={newStakeholder.email || ''}
                  onChange={(e) => setNewStakeholder({ ...newStakeholder, email: e.target.value })}
                  className="bg-input border-border"
                />
                <Input
                  placeholder="Department (optional)"
                  value={newStakeholder.department || ''}
                  onChange={(e) => setNewStakeholder({ ...newStakeholder, department: e.target.value })}
                  className="bg-input border-border"
                />
              </div>
              <Button
                onClick={handleAddStakeholder}
                variant="outline"
                size="sm"
                className="w-full"
                disabled={!newStakeholder.name || !newStakeholder.role}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Stakeholder
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Scope and Objectives */}
        <Card className="bg-gradient-card border-border">
          <CardHeader>
            <CardTitle>Scope & Objectives</CardTitle>
            <CardDescription>
              Define what's in scope and project objectives
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="scope">Scope</Label>
              <Textarea
                id="scope"
                value={details.scope || ''}
                onChange={(e) => setDetails({ ...details, scope: e.target.value })}
                placeholder="Define what is and isn't in scope for this threat model"
                className="bg-input border-border resize-none"
                rows={3}
              />
            </div>

            <div>
              <Label>Objectives</Label>
              {details.objectives?.map((objective, index) => (
                <div key={index} className="flex items-center gap-2 mt-2">
                  <Input
                    value={objective}
                    onChange={(e) => {
                      const objectives = [...(details.objectives || [])];
                      objectives[index] = e.target.value;
                      setDetails({ ...details, objectives });
                    }}
                    className="bg-input border-border"
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      const objectives = [...(details.objectives || [])];
                      objectives.splice(index, 1);
                      setDetails({ ...details, objectives });
                    }}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ))}
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const objectives = [...(details.objectives || []), ''];
                  setDetails({ ...details, objectives });
                }}
                className="mt-2"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Objective
              </Button>
            </div>

            <div>
              <Label>Assumptions</Label>
              {details.assumptions?.map((assumption, index) => (
                <div key={index} className="flex items-center gap-2 mt-2">
                  <Input
                    value={assumption}
                    onChange={(e) => {
                      const assumptions = [...(details.assumptions || [])];
                      assumptions[index] = e.target.value;
                      setDetails({ ...details, assumptions });
                    }}
                    className="bg-input border-border"
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      const assumptions = [...(details.assumptions || [])];
                      assumptions.splice(index, 1);
                      setDetails({ ...details, assumptions });
                    }}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ))}
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const assumptions = [...(details.assumptions || []), ''];
                  setDetails({ ...details, assumptions });
                }}
                className="mt-2"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Assumption
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* External References & Tags */}
        <Card className="bg-gradient-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Tag className="w-5 h-5" />
              References & Tags
            </CardTitle>
            <CardDescription>
              External links and categorization tags
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="jira-link">Jira Link</Label>
              <Input
                id="jira-link"
                value={details.jiraLink || ''}
                onChange={(e) => setDetails({ ...details, jiraLink: e.target.value })}
                placeholder="https://company.atlassian.net/browse/PROJ-123"
                className="bg-input border-border"
              />
            </div>

            <div>
              <Label htmlFor="confluence-link">Confluence Link</Label>
              <Input
                id="confluence-link"
                value={details.confluenceLink || ''}
                onChange={(e) => setDetails({ ...details, confluenceLink: e.target.value })}
                placeholder="https://company.atlassian.net/wiki/spaces/PROJ/pages/123"
                className="bg-input border-border"
              />
            </div>

            <div>
              <Label>Tags</Label>
              <div className="flex flex-wrap gap-2 mb-2">
                {details.tags?.map((tag) => (
                  <Badge key={tag} variant="secondary" className="bg-secondary/50">
                    {tag}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveTag(tag)}
                      className="ml-1 h-4 w-4 p-0 hover:bg-transparent"
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </Badge>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder="Add tag"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAddTag()}
                  className="bg-input border-border"
                />
                <Button
                  onClick={handleAddTag}
                  variant="outline"
                  size="sm"
                  disabled={!newTag}
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div>
              <Label>External References</Label>
              {details.externalReferences?.map((ref, index) => (
                <div key={index} className="flex items-center gap-2 mt-2">
                  <Input
                    value={ref}
                    onChange={(e) => {
                      const references = [...(details.externalReferences || [])];
                      references[index] = e.target.value;
                      setDetails({ ...details, externalReferences: references });
                    }}
                    placeholder="https://example.com/reference"
                    className="bg-input border-border"
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      const references = [...(details.externalReferences || [])];
                      references.splice(index, 1);
                      setDetails({ ...details, externalReferences: references });
                    }}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ))}
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const references = [...(details.externalReferences || []), ''];
                  setDetails({ ...details, externalReferences: references });
                }}
                className="mt-2"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Reference
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end pt-6 border-t border-border">
        <Button 
          onClick={handleSave}
          className="bg-gradient-primary hover:shadow-cyber transition-all duration-300"
        >
          Save Project Details
        </Button>
      </div>
    </div>
  );
};