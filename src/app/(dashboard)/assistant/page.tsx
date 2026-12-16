import { AssistantChat } from "@/components/assistant/assistant-chat";
import { DashboardPageHeader } from "@/components/dashboard/page-header";

export default function AssistantPage() {
  return (
    <div className="w-full space-y-6">
      <DashboardPageHeader
        title="Your AI career assistant"
        description="Get practical career guidance and BOOGLE product help. Manage Boogly's saved career-profile and workspace permissions separately in Settings."
      />
      <AssistantChat className="min-h-[70vh]" />
    </div>
  );
}
