import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Users } from "lucide-react";
import { useMembers, useMeetings, useAttendance, useCreateAttendance, useUpdateAttendance, TODAY } from "../data";
import type { Attendance } from "../data";
import { PageHeader } from "../components/PageHeader";
import { Card } from "../components/Card";
import { Button } from "../components/Button";
import { Badge } from "../components/Badge";
import { List, ListItem } from "../components/List";
import { Media } from "../components/Media";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "../components/Select";
import { EmptyState } from "../components/EmptyState";
import { toast } from "../components/Toast";

type Status = "出席" | "遅刻" | "欠席";
const STATUSES: Status[] = ["出席", "遅刻", "欠席"];
const TONE = { 出席: "success", 遅刻: "warning", 欠席: "error", 未記録: "neutral" } as const;

export default function AttendancePage() {
  const navigate = useNavigate();
  const members = useMembers();
  const meetings = useMeetings();
  const attendance = useAttendance();
  const createAttendance = useCreateAttendance();
  const updateAttendance = useUpdateAttendance();

  const upcoming = meetings.filter((m) => m.date >= TODAY).sort((a, b) => a.date.localeCompare(b.date));
  const defaultMeeting = (upcoming[0] ?? meetings[0])?.id ?? "";
  const [meetingId, setMeetingId] = useState<string>(defaultMeeting);
  const meeting = meetings.find((m) => m.id === meetingId);

  const recordFor = (memberId: string): Attendance | undefined =>
    attendance.find((a) => a.meetingId === meetingId && a.memberId === memberId);
  const statusOf = (memberId: string) => recordFor(memberId)?.status ?? "未記録";

  const counts = {
    出席: members.filter((m) => statusOf(m.id) === "出席").length,
    遅刻: members.filter((m) => statusOf(m.id) === "遅刻").length,
    欠席: members.filter((m) => statusOf(m.id) === "欠席").length,
    未記録: members.filter((m) => statusOf(m.id) === "未記録").length,
  };

  const setStatus = async (memberId: string, status: Status) => {
    const existing = recordFor(memberId);
    if (existing) {
      await updateAttendance(existing.id, { status });
    } else {
      await createAttendance({ meetingId, memberId, status, note: "" });
    }
  };

  return (
    <div className="space-y-4 md:space-y-6">
      <PageHeader
        title="出席"
        actions={
          <Button variant="primary" size="md" onClick={() => navigate("/attendance/new")}>
            新規出席
          </Button>
        }
      />

      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <Select value={meetingId} onValueChange={setMeetingId}>
          <SelectTrigger aria-label="全体会を選択" className="md:w-96">
            <SelectValue placeholder="全体会を選択" />
          </SelectTrigger>
          <SelectContent>
            {meetings
              .slice()
              .sort((a, b) => b.date.localeCompare(a.date))
              .map((m) => (
                <SelectItem key={m.id} value={m.id}>
                  {m.date} {m.title}
                </SelectItem>
              ))}
          </SelectContent>
        </Select>
        {meeting && (
          <p className="text-sm text-secondary">
            {meeting.startTime}–{meeting.endTime} · {meeting.location}
          </p>
        )}
      </div>

      <Card className="overflow-hidden p-0">
        <div className="grid grid-cols-2 md:grid-cols-4">
          {(["出席", "遅刻", "欠席", "未記録"] as const).map((k) => (
            <div key={k} className="p-[var(--panel-pad,1rem)] shadow-[-1px_-1px_0_0_var(--color-border-weak)]">
              <p className="text-sm text-secondary">{k}</p>
              <p className="text-[length:var(--type-stat,1.5rem)] [font-weight:var(--weight-stat,600)] tabular-nums">
                {counts[k]}
              </p>
            </div>
          ))}
        </div>
      </Card>

      {members.length === 0 ? (
        <EmptyState
          icon={<Users />}
          title="メンバーがいません"
          description="メンバーを登録すると出席を記録できます。"
          action={
            <Button variant="primary" onClick={() => navigate("/members/new")}>
              新規メンバー
            </Button>
          }
        />
      ) : (
        <List>
          {members.map((m) => {
            const status = statusOf(m.id);
            const unrecorded = status === "未記録";
            return (
              <ListItem
                key={m.id}
                to={`/members/${m.id}`}
                className={unrecorded ? "bg-accent-soft" : undefined}
                leading={<Media initials={m.name} shape="circle" size="sm" />}
                title={m.name}
                description={`${m.role} · ${m.grade} ${m.className}`}
                trailing={
                  <div className="flex items-center gap-1" onClick={(e) => e.preventDefault()}>
                    {STATUSES.map((s) => (
                      <Button
                        key={s}
                        size="sm"
                        variant={status === s ? "primary" : "tertiary"}
                        aria-pressed={status === s}
                        onClick={(e) => {
                          e.preventDefault();
                          setStatus(m.id, s).then(() => toast(`${m.name}：${s}`));
                        }}
                      >
                        {s}
                      </Button>
                    ))}
                    <Badge tone={TONE[status]} className="ml-1 hidden md:inline-flex">
                      {status}
                    </Badge>
                  </div>
                }
              />
            );
          })}
        </List>
      )}
    </div>
  );
}
