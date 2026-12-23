import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarDays, MapPin, Users } from "lucide-react";
import { useMeetings, TODAY } from "../data";
import type { Meeting } from "../data";
import { PageHeader } from "../components/PageHeader";
import { Button } from "../components/Button";
import { Badge } from "../components/Badge";
import { Card } from "../components/Card";
import { List, ListItem } from "../components/List";
import { DetailList, DetailItem } from "../components/DetailList";
import { EmptyState } from "../components/EmptyState";
import { Media } from "../components/Media";

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

function formatDate(date: string): string {
  const d = new Date(`${date}T00:00:00`);
  return `${d.getMonth() + 1}月${d.getDate()}日(${WEEKDAYS[d.getDay()]})`;
}

function monthLabel(date: string): string {
  const d = new Date(`${date}T00:00:00`);
  return `${d.getFullYear()}年${d.getMonth() + 1}月`;
}

export default function MeetingsPage() {
  const navigate = useNavigate();
  const meetings = useMeetings();
  const sorted = [...meetings].sort((a, b) => a.date.localeCompare(b.date));
  const upcoming = sorted.find((m) => m.date >= TODAY) ?? sorted[0];
  const [selectedId, setSelectedId] = useState<string | undefined>(upcoming?.id);
  const selected: Meeting | undefined =
    meetings.find((m) => m.id === selectedId) ?? upcoming;

  const monthSource = selected?.date ?? TODAY;
  const [y, m] = monthSource.split("-").map(Number);
  const daysInMonth = new Date(y, m, 0).getDate();
  const firstWeekday = new Date(y, m - 1, 1).getDay();
  const monthPrefix = `${y}-${String(m).padStart(2, "0")}`;
  const monthMeetings = sorted.filter((mt) => mt.date.startsWith(monthPrefix));

  const cells: (number | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const newMeeting = () => navigate("/meetings/new");

  return (
    <>
      <PageHeader
        title="予定"
        actions={<Button variant="primary" onClick={newMeeting}>新規全体会</Button>}
      />

      {meetings.length === 0 ? (
        <EmptyState
          icon={<CalendarDays />}
          title="全体会がまだありません"
          description="登録した全体会がここに並びます。"
          action={<Button variant="primary" onClick={newMeeting}>新規全体会</Button>}
        />
      ) : (
        <>
          <section aria-label="月間予定表">
            <h2 className="mb-2 text-base font-semibold text-primary">{monthLabel(monthSource)}</h2>
            <Card className="overflow-hidden p-0">
              <div className="grid grid-cols-7 border-b border-border-weak text-center text-xs text-secondary">
                {WEEKDAYS.map((w) => (
                  <div key={w} className="py-2">{w}</div>
                ))}
              </div>
              <div className="grid grid-cols-7">
                {cells.map((day, i) => {
                  if (day === null) {
                    return <div key={`e-${i}`} className="min-h-14 border-b border-border-weak" />;
                  }
                  const iso = `${monthPrefix}-${String(day).padStart(2, "0")}`;
                  const hit = monthMeetings.find((mt) => mt.date === iso);
                  const isSelected = hit && hit.id === selected?.id;
                  return (
                    <button
                      key={iso}
                      type="button"
                      disabled={!hit}
                      onClick={() => hit && setSelectedId(hit.id)}
                      className={`flex min-h-14 flex-col items-center gap-1 border-b border-border-weak py-2 text-sm ${
                        isSelected ? "bg-accent-soft text-primary" : "text-primary"
                      } ${hit ? "cursor-pointer hover:bg-inset" : "text-secondary"}`}
                    >
                      <span className={iso === TODAY ? "font-semibold text-accent-ink" : ""}>{day}</span>
                      {hit && <span className="size-1.5 rounded-full bg-accent" />}
                    </button>
                  );
                })}
              </div>
            </Card>
          </section>

          {selected && (
            <section aria-label="選択中の全体会" className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-primary">{formatDate(selected.date)}の全体会</h2>
                <Button variant="secondary" size="sm" onClick={() => navigate(`/meetings/${selected.id}`)}>
                  詳細
                </Button>
              </div>
              <DetailList>
                <DetailItem label="時間">{selected.startTime} – {selected.endTime}</DetailItem>
                <DetailItem label="場所">
                  <span className="inline-flex items-center gap-1"><MapPin className="size-4" />{selected.location}</span>
                </DetailItem>
                <DetailItem label="議題">{selected.agenda}</DetailItem>
              </DetailList>
            </section>
          )}

          <section aria-label="全体会の一覧" className="space-y-2">
            <h2 className="text-base font-semibold text-primary">全体会の一覧</h2>
            <List>
              {sorted.map((mt) => (
                <ListItem
                  key={mt.id}
                  to={`/meetings/${mt.id}`}
                  leading={<Media icon={<Users />} />}
                  title={mt.title}
                  description={`${formatDate(mt.date)} ${mt.startTime} · ${mt.location}`}
                  trailing={
                    mt.date === TODAY ? (
                      <Badge tone="info">今日</Badge>
                    ) : mt.date > TODAY && mt.id === upcoming?.id ? (
                      <Badge tone="info">次回</Badge>
                    ) : null
                  }
                />
              ))}
            </List>
          </section>
        </>
      )}
    </>
  );
}
