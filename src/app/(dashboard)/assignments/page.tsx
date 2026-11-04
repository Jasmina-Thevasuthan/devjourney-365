import { PageHeader } from "@/components/layout/page-header";
import { AssignmentsExplorer } from "@/components/assignments/assignments-explorer";
import { getAssignments, computePhaseGateSummaries } from "@/lib/assignments-data";

export const dynamic = "force-dynamic";

export default async function AssignmentsPage() {
  const assignments = await getAssignments();
  const phaseGates = computePhaseGateSummaries(assignments);
  const submittedOrBetter = assignments.filter((a) => a.status !== "not_started" && a.status !== "in_progress").length;
  const passed = assignments.filter((a) => a.status === "passed").length;

  return (
    <div>
      <PageHeader
        title="Assignments"
        description={`${submittedOrBetter} submitted, ${passed} passed, out of ${assignments.length} assignments.`}
      />
      <AssignmentsExplorer assignments={assignments} phaseGates={phaseGates} />
    </div>
  );
}
