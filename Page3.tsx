import { useNavigate } from "react-router-dom";
import { Kanban } from "../components/Kanban";
import { PageHeader } from "../components/PageHeader";
import { Button } from "../components/Button";
import { Badge } from "../components/Badge";
import { useTasks, useMembers, useMeetings, useUpdateTask, TODAY } from "../data";
import type { Task } from "../data";

const STAGES = [
  { key: "未着手", title: "未着手" },
  { key: "進行中", title: "進行中" },
  { key: "完了", title: "完了" },
];

function formatDate(s: string) {
  return new Date(`${s}T00:00:00`).toLocaleDateString("ja-JP", { month: "numeric", day: "numeric" });
}

export default function TasksPage() {
  const navigate = useNavigate();
  const tasks = useTasks();
  const members = useMembers();
  const meetings = useMeetings();
  const updateTask = useUpdateTask();

  return (
    <div className="space-y-4 md:space-y-6">
      <PageHeader
        title="仕事"
        actions={<Button variant="primary" onClick={() => navigate("/tasks/new")}>新規の仕事</Button>}
      />
      <Kanban<Task>
        columns={STAGES}
        items={tasks}
        getItemId={(t) => t.id}
        getColumnKey={(t) => t.status}
        onMove={(t, status) => updateTask(t.id, { status: status as Task["status"] })}
        onCardClick={(t) => navigate(`/tasks/${t.id}`)}
        renderCard={(t) => {
          const member = members.find((m) => m.id === t.memberId);
          const meeting = meetings.find((m) => m.id === t.meetingId);
          const overdue = t.status !== "完了" && t.dueDate < TODAY;
          return (
            <>
              <p className="text-sm font-medium">{t.title}</p>
              <p className="mt-0.5 text-xs text-secondary">
                {member?.name ?? "未定"} · {meeting ? formatDate(meeting.date) : ""}全体会で決定
              </p>
              <div className="mt-2 flex items-center gap-2">
                <Badge tone={overdue ? "error" : "neutral"}>
                  期限 {formatDate(t.dueDate)}{overdue ? " 超過" : ""}
                </Badge>
              </div>
            </>
          );
        }}
      />
    </div>
  );
}
