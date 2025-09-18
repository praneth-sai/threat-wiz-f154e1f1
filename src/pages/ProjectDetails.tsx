import { ProjectDetailsPanel } from '@/components/ProjectDetailsPanel';
import { ProjectDetails } from '@/types/threat-model';

interface ProjectDetailsPageProps {
  projectDetails?: ProjectDetails;
  onSave: (details: ProjectDetails) => void;
}

export const ProjectDetailsPage: React.FC<ProjectDetailsPageProps> = ({
  projectDetails,
  onSave
}) => {
  return (
    <div className="min-h-screen bg-background">
      <ProjectDetailsPanel 
        projectDetails={projectDetails}
        onSave={onSave}
      />
    </div>
  );
};