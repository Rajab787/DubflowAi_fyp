import VideoWorkspaceView from '@/components/dashboard/workspace/VideoWorkspaceView';

export const metadata = {
  title: 'Video Workspace — DubFlow AI',
  description: 'Check Urdu dub availability, run the dubbing workflow, and launch the segment editor.',
};

export default async function ProjectWorkspacePage({ params }) {
  const { projectId } = await params;
  return <VideoWorkspaceView projectId={projectId} />;
}
