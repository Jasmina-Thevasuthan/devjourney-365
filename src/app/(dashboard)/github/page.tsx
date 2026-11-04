import { PageHeader } from "@/components/layout/page-header";
import { ReposGrid } from "@/components/github/repos-grid";
import { getGithubRepos, getProjectOptions } from "@/lib/github-repos-data";

export const dynamic = "force-dynamic";

export default async function GitHubPortfolioPage() {
  const [repos, projectOptions] = await Promise.all([getGithubRepos(), getProjectOptions()]);
  const complete = repos.filter((r) => r.status === "complete").length;

  return (
    <div>
      <PageHeader
        title="GitHub Portfolio"
        description={
          repos.length > 0
            ? `${complete} of ${repos.length} repositories complete.`
            : "Your public body of work, tracked in one place."
        }
      />
      <ReposGrid repos={repos} projectOptions={projectOptions} />
    </div>
  );
}
