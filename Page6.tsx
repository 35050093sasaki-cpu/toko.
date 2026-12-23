import { useParams, useNavigate } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { Button } from "../components/Button";
import { Badge } from "../components/Badge";
import { DetailList, DetailItem } from "../components/DetailList";
import { List, ListItem } from "../components/List";
import { Media } from "../components/Media";
import { EmptyState } from "../components/EmptyState";
import { useMembers, useMeetings, useAttendance, useTasks } from "../data";
import type { Attendance } from "../data";

const STATUS_TONE: Record<Attendance["status"], "success" | "warning" | "error" | "neutral"> = {
  "出席": "success",
  "遅刻": "warning",
  "欠席": "error",
  "未記録": "neutral",
};

const TASK_TONE = { "未着手": "neutral", "進行中": "info", "完了": "success" } as const;

export default function MemberDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const members = useMembers();
  const meetings = useMeetings();
  const attendance = useAttendance();
  const tasks = useTasks();

  const member = members.find((m) => m.id === id);

  if (!member) {
    return (
      <EmptyState
        title="メンバーが見つかりません"
        description="一覧からメンバーを選び直してください。"
      />
    );
  }

  const history = attendance
    .filter((a) => a.memberId === member.id)
    .map((a) => ({ record: a, meeting: meetings.find((m) => m.id === a.meetingId) }))
    .filter((x) => x.meeting)
    .sort((a, b) => (a.meeting!.date < b.meeting!.date ? 1 : -1));

  const myTasks = tasks.filter((t) => t.memberId === member.id);

  return (
    <div className="space-y-6">
      <PageHeader
        title={member.name}
        breadcrumbs={[{ label: "出席", to: "/attendance" }]}
        actions={
          <Button variant="secondary" onClick={() => navigate(`/members/${member.id}/edit`)}>
            編集
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div className="flex flex-col gap-4">
          <Media icon={undefined} initials={member.name} shape="circle" size="lg" />
          <DetailList title="基本情報">
            <DetailItem label="役職">{member.role}</DetailItem>
            <DetailItem label="学年">{member.grade}</DetailItem>
            <DetailItem label="クラス">{member.className}</DetailItem>
          </DetailList>
        </div>

        <div className="flex flex-col gap-6">
          <section className="space-y-2">
            <h2 className="text-base font-semibold text-primary">出席履歴</h2>
            <List
              emptyState={
                <EmptyState title="出席の記録がありません" description="全体会ごとの出席がここに並びます。" />
              }
            >
              {history.map(({ record, meeting }) => (
                <ListItem
                  key={record.id}
                  to={`/meetings/${meeting!.id}`}
                  title={meeting!.title}
                  description={new Date(`${meeting!.date}T00:00:00`).toLocaleDateString("ja-JP", {
                    month: "numeric",
                    day: "numeric",
                    weekday: "short",
                  })}
                  trailing={<Badge tone={STATUS_TONE[record.status]}>{record.status}</Badge>}
                />
              ))}
            </List>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-primary">担当の仕事</h2>
            <List
              emptyState={
                <EmptyState title="担当の仕事はありません" description="全体会で決まった仕事がここに並びます。" />
              }
            >
              {myTasks.map((task) => (
                <ListItem
                  key={task.id}
                  to={`/tasks/${task.id}`}
                  title={task.title}
                  description={`期限 ${new Date(`${task.dueDate}T00:00:00`).toLocaleDateString("ja-JP", {
                    month: "numeric",
                    day: "numeric",
                  })}`}
                  trailing={<Badge tone={TASK_TONE[task.status]}>{task.status}</Badge>}
                />
              ))}
            </List>
          </section>
        </div>
      </div>
    </div>
  );
}
