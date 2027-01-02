import EditorWorkspace from '@/components/dashboard/EditorWorkspace';
import { getProjectById } from '@/lib/demo/mockStudioData';

export async function generateMetadata({ params }) {
  const { projectId } = await params;
  const project = getProjectById(projectId);
  if (!project) {
    return {
      title: 'Studio Editor — DubFlow AI',
      description: 'Edit and review English to Urdu dubbing segments in DubFlow AI.',
    };
  }
  return {
    title: `${project.title} — Studio Editor | DubFlow AI`,
    description: `Edit and review ${project.sourceLanguage} to ${project.targetLanguage} dubbing segments for ${project.title}.`,
  };
}

export default async function EditorProjectPage({ params }) {
  const { projectId } = await params;
  return <EditorWorkspace projectId={projectId} />;
}
