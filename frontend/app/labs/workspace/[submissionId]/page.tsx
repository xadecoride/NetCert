"use client";

import { useParams } from "next/navigation";
import { Suspense } from "react";
import { Spinner } from "@phosphor-icons/react";
import { withAuth } from "@/lib/with-auth";
import { LabWorkspace } from "@/components/lab/LabWorkspace";

function LabWorkspacePageContent() {
  const params = useParams();
  const submissionId = params.submissionId as string;
  return <LabWorkspace submissionId={submissionId} />;
}

function LabWorkspacePage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[100dvh] bg-coal-50 dark:bg-coal-1000">
          <Spinner className="h-8 w-8 text-signal-500 animate-spin" weight="bold" />
        </div>
      }
    >
      <LabWorkspacePageContent />
    </Suspense>
  );
}

export default withAuth(LabWorkspacePage);
