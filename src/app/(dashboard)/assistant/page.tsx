import { AssistantChat } from "@/components/assistant/assistant-chat";
import { DashboardPageHeader } from "@/components/dashboard/page-header";

export default function AssistantPage() {
  return (
    <div className="w-full space-y-6">
      <DashboardPageHeader
        title="Your AI career assistant"
        description="Get clear, practical help with your job search and JobHunter tools. Choose what information you want to share in each message."
      />
      <AssistantChat className="min-h-[70vh]" />
    </div>
  );
}
