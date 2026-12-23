import { useParams, useNavigate } from "react-router-dom";
import { Pencil, ListChecks } from "lucide-react";
import { PageHeader } from "../components/PageHeader";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { Badge } from "../components/Badge";
import { DetailList, DetailItem } from "../components/DetailList";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "../components/Select";
import { Media } from "../components/Media";
import { EmptyState } from "../components/EmptyState";
import { toast } from "../components/Toast";
import { useTasks, useMembers, useMeetings, useUpdateTask, type Task } from "../data";

const STATUS_TONE = { 未着手: "neutral", 進行中: "info", 完了: "success" } as const;

export default function TaskDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const tasks = useTasks();
  const members = useMembers();
  const meetings = useMeetings();
  const updateTask = useUpdateTask();

  const task = tasks.find((t) => t.id === id);
  if (!task) {
    return (
      <EmptyState
        icon={<ListChecks />}
        title="仕事が見つかりません"
        description="削除されたか、URLが間違っています。"
        action={<Button onClick={() => navigate("/tasks")}>仕事一覧へ</Button>}
      />
    );
  }

  const member = members.find((m) => m.id === task.memberId);
  const meeting = meetings.find((m) => m.id === task.meetingId);

  const changeStatus = (status: Task["status"]) => {
    updateTask(task.id, { status });
    toast("状態を更新しました", { description: status });
  };

  return (
    <>
      <PageHeader
        title={task.title}
        breadcrumbs={[{ label: "仕事", to: "/tasks" }]}
        actions={
          <Button variant="secondary" onClick={() => navigate(`/tasks/${task.id}/edit`)}>
            <Pencil /> 編集
          </Button>
        }
      />

      <Card className="space-y-6">
        <div className="flex items-center justify-between gap-3">
          <Badge tone={STATUS_TONE[task.status]}>{task.status}</Badge>
          <Select value={task.status} onValueChange={(v) => changeStatus(v as Task["status"])}>
            <SelectTrigger aria-label="状態を変更" className="w-auto">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="未着手">未着手</SelectItem>
              <SelectItem value="進行中">進行中</SelectItem>
              <SelectItem value="完了">完了</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <DetailList>
          <DetailItem label="担当者">
            <span className="flex items-center gap-2">
              <Media initials={member?.name ?? "?"} shape="circle" size="sm" />
              {member ? `${member.name}（${member.className}）` : "未定"}
            </span>
          </DetailItem>
          <DetailItem label="期限">
            {new Date(`${task.dueDate}T00:00:00`).toLocaleDateString("ja-JP", {
              month: "numeric",
              day: "numeric",
              weekday: "short",
            })}
          </DetailItem>
          <DetailItem label="元の全体会">
            {meeting ? (
              <a href={`/meetings/${meeting.id}`} className="text-accent-ink underline-offset-2 hover:underline">
                {meeting.title}（{meeting.date}）
              </a>
            ) : (
              "なし"
            )}
          </DetailItem>
        </DetailList>
      </Card>

      <Card>
        <h3 className="text-base font-semibold">内容</h3>
        <p className="mt-2 whitespace-pre-line text-sm text-secondary">{task.description}</p>
      </Card>
    </>
  );
}
