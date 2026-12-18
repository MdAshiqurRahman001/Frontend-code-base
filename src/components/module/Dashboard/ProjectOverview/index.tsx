"use client";

import { useState } from "react";
import ProjectHeader from "./ProjectHeader";
import Timeline from "./Timeline";
import Deliverables from "./Deliverables";
import Cancellation from "./Cancellation";
import ProjectSwitcher from "./ProjectSwitcher";
import ProjectSummaryCards from "./ProjectSummaryCards";
import { DEMO_PROJECTS } from "@/constants/demoData";
import {
  useGetProjectsQuery,
  useUpdateMilestoneStatusMutation,
  useCancelProjectMutation,
} from "@/redux/api/projectsApi";
import { Milestone, Project } from "@/types";
import { toList } from "@/utils/apiList";
import { getApiErrorMessage } from "@/utils/apiError";
import {
  DEMO_NOT_SAVED,
  DemoPreviewBanner,
  QueryEmpty,
  QueryError,
  QueryLoading,
} from "@/components/shared/QueryState";
import { toast } from "sonner";

export default function DashboardProjectsModule() {
  const { data, isLoading, isError, error, refetch } = useGetProjectsQuery();
  const [updateMilestoneApi] = useUpdateMilestoneStatusMutation();
  const [cancelProjectApi] = useCancelProjectMutation();

  const [showDemo, setShowDemo] = useState(false);
  const [demoProjects, setDemoProjects] = useState<Project[]>(DEMO_PROJECTS);
  const [selectedProjectId, setSelectedProjectId] = useState<number | string | null>(null);

  const isDemo = isError && showDemo;
  const projects = isDemo ? demoProjects : toList<Project>(data?.data);
  const currentProject = projects.find((p) => p.id === selectedProjectId) ?? projects[0];

  if (isLoading) return <QueryLoading label="Loading projects..." />;
  if (isError && !showDemo) {
    return (
      <QueryError
        title="Could not load projects"
        error={error}
        onRetry={refetch}
        onShowDemo={() => setShowDemo(true)}
      />
    );
  }
  if (!currentProject) return <QueryEmpty message="No projects yet." />;

  const handleUpdateMilestoneStatus = async (
    milestoneId: number | string,
    newStatus: Milestone["status"]
  ) => {
    if (isDemo) {
      setDemoProjects((prev) =>
        prev.map((proj) =>
          proj.id !== currentProject.id
            ? proj
            : {
                ...proj,
                milestones: proj.milestones.map((m) =>
                  m.id === milestoneId ? { ...m, status: newStatus } : m
                ),
              }
        )
      );
      toast.info(DEMO_NOT_SAVED);
      return;
    }
    try {
      await updateMilestoneApi({
        projectId: currentProject.id,
        milestoneId,
        status: newStatus,
      }).unwrap();
      toast.success(`Milestone status updated to ${newStatus}.`);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Could not update the milestone."));
    }
  };

  const handleInitiateCancellation = async () => {
    if (isDemo) {
      setDemoProjects((prev) =>
        prev.map((p) => (p.id === currentProject.id ? { ...p, status: "Cancelled" } : p))
      );
      toast.info(DEMO_NOT_SAVED);
      return;
    }
    try {
      await cancelProjectApi({ projectId: currentProject.id }).unwrap();
      toast.success("Project cancelled.");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Could not cancel the project."));
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full pb-10">
      {isDemo && (
        <DemoPreviewBanner
          onRetry={() => {
            setShowDemo(false);
            refetch();
          }}
        />
      )}

      {/* 1. Project Header with status badge */}
      <ProjectHeader title={currentProject.title} status={currentProject.status} />

      {/* 2. Project Switcher / Tabs */}
      <ProjectSwitcher
        projects={projects}
        selectedProjectId={currentProject.id}
        onSelectProject={setSelectedProjectId}
      />

      {/* 3. Project Summary Cards */}
      <ProjectSummaryCards project={currentProject} />

      {/* 4. Interactive Timeline & Milestones */}
      <Timeline
        milestones={currentProject.milestones}
        onUpdateStatus={handleUpdateMilestoneStatus}
      />

      {/* 5. Deliverables & Cancellation Modals */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Deliverables projectStatus={currentProject.status} />
        <Cancellation
          projectStatus={currentProject.status}
          onInitiateCancellation={handleInitiateCancellation}
        />
      </div>
    </div>
  );
}
