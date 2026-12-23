import { useParams, useNavigate } from "react-router-dom";
import { Pencil, CalendarDays, MapPin, ClipboardList, Users } from "lucide-react";
import { PageHeader } from "../components/PageHeader";
import { Button } from "../components/Button";
import { Badge } from "../components/Badge";
import { DetailList, DetailItem } from "../components/DetailList";
import { List, ListItem } from "../components/List";
import { EmptyState } from "../components/EmptyState";
import { Media } from "../components/Media";
import { useMeetings, useAttendance, useTasks, useMembers } from "../data";
import type { Attendance } from "../data";

const ATTENDANCE_TONE = { 出席: "success", 遅刻: "warning", 欠席: "error", 未記録: "neutral" } as const;
const TASK_TONE = { 未着手: "neutral", 進行中: "info", 完了: "success" } as const;

function formatDate(s: string) {
  return new Date(`${s}T00:00:00`).toLocaleDateString("ja-JP", {
    month: "numeric",
    day: "numeric",
    weekday: "short",
  });
}

export default function MeetingDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const meetings = useMeetings();
  const attendance = useAttendance();
  const tasks = useTasks();
  const members = useMembers();

  const meeting = meetings.find((m) => m.id === id);

  if (!meeting) {
    return (
      <EmptyState
        title="全体会が見つかりません"
        description="削除されたか、リンクが古い可能性があります。"
      />
    );
  }

  const meetingAttendance: Attendance[] = attendance.filter((a) => a.meetingId === meeting.id);
  const meetingTasks = tasks.filter((t) => t.meetingId === meeting.id);
  const agendaItems = meeting.agenda
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <div className="space-y-4 md:space-y-6">
      <PageHeader
        title={meeting.title}
        breadcrumbs={[{ label: "予定", to: "/meetings" }]}
        actions={
          <Button variant="secondary" size="md" onClick={() => navigate(`/meetings/${id}/edit`)}>
            <Pencil /> 編集
          </Button>
        }
      />

      <DetailList>
        <DetailItem label="日付">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="size-4 text-secondary" />
            {formatDate(meeting.date)} {meeting.startTime}–{meeting.endTime}
          </span>
        </DetailItem>
        <DetailItem label="場所">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="size-4 text-secondary" />
            {meeting.location}
          </span>
        </DetailItem>
      </DetailList>

      <section className="space-y-6">
        <section className="space-y-2">
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <ClipboardList className="size-4" /> 議題
          </h2>
          {agendaItems.length === 0 ? (
            <p className="text-sm text-secondary">議題はまだありません</p>
          ) : (
            <ol className="list-decimal space-y-1 pl-5 text-sm">
              {agendaItems.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ol>
          )}
        </section>

        <section className="space-y-2">
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <Users className="size-4" /> 出席状況
          </h2>
          {meetingAttendance.length === 0 ? (
            <p className="text-sm text-secondary">出席はまだ記録されていません</p>
          ) : (
            <List>
              {meetingAttendance.map((a) => {
                const member = members.find((m) => m.id === a.memberId);
                if (!member) return null;
                return (
                  <ListItem
                    key={a.id}
                    to={`/members/${member.id}`}
                    leading={<Media initials={member.name} shape="circle" />}
                    title={member.name}
                    description={`${member.role} · ${member.className}`}
                    trailing={<Badge tone={ATTENDANCE_TONE[a.status]}>{a.status}</Badge>}
                  />
                );
              })}
            </List>
          )}
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold">この回で決まった仕事</h2>
          {meetingTasks.length === 0 ? (
            <p className="text-sm text-secondary">仕事はまだありません</p>
          ) : (
            <List>
              {meetingTasks.map((t) => {
                const owner = members.find((m) => m.id === t.memberId);
                return (
                  <ListItem
                    key={t.id}
                    to={`/tasks/${t.id}`}
                    title={t.title}
                    description={`${owner?.name ?? "担当未定"} · 期限 ${formatDate(t.dueDate)}`}
                    trailing={<Badge tone={TASK_TONE[t.status]}>{t.status}</Badge>}
                  />
                );
              })}
            </List>
          )}
        </section>
      </section>
    </div>
  );
}
