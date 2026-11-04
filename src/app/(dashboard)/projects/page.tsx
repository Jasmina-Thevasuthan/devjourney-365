import { PageHeader } from "@/components/layout/page-header";
import { ProjectsBoard } from "@/components/projects/projects-board";
import { getProjects } from "@/lib/projects-data";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const projects = await getProjects();
  const completed = projects.filter((p) => p.status === "completed").length;

  return (
    <div>
      <PageHeader
        title="Projects"
        description={
          projects.length > 0
            ? `${completed} of ${projects.length} project(s) completed.`
            : "No projects yet — create one from an idea you want to build."
        }
      />
      <ProjectsBoard projects={projects} />
    </div>
  );
}
