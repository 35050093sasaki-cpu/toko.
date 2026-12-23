import { Card } from "../components/Card";
import { PageHeader } from "../components/PageHeader";
import { Badge } from "../components/Badge";
import { Progress } from "../components/Progress";
import { List, ListItem } from "../components/List";
import { EmptyState } from "../components/EmptyState";
import { Media } from "../components/Media";
import { CalendarDays, MapPin, ClipboardList } from "lucide-react";
import { useMembers, useMeetings, useAttendance, useTasks, TODAY } from "../data";

const STATUS_TONE = { 未着手: "neutral", 進行中: "info", 完了: "success" } as const;

function formatDate(s: string): string {
	const d = new Date(s.length === 10 ? `${s}T00:00:00` : s);
	return d.toLocaleDateString("ja-JP", { month: "long", day: "numeric", weekday: "short" });
}

export default function HomePage() {
	const members = useMembers();
	const meetings = useMeetings();
	const attendance = useAttendance();
	const tasks = useTasks();

	const nextMeeting = meetings
		.filter((m) => m.date >= TODAY)
		.sort((a, b) => a.date.localeCompare(b.date))[0];

	const nextAttendance = nextMeeting
		? attendance.filter((a) => a.meetingId === nextMeeting.id && a.status !== "未記録")
		: [];
	const recordedCount = nextAttendance.length;
	const totalMembers = members.length;

	const openTasks = tasks
		.filter((t) => t.status !== "完了")
		.sort((a, b) => a.dueDate.localeCompare(b.dueDate));

	return (
		<>
			<PageHeader title="ホーム" />

			{nextMeeting ? (
				<Card className="space-y-4 border-2 border-primary p-5 md:p-7">
					<div>
						<p className="text-sm text-secondary">次回の全体会</p>
						<h2 className="mt-1 text-xl font-semibold md:text-2xl">{nextMeeting.title}</h2>
					</div>
					<div className="space-y-2 text-sm">
						<p className="flex items-center gap-2">
							<CalendarDays className="size-4 shrink-0" />
							{formatDate(nextMeeting.date)} {nextMeeting.startTime}〜{nextMeeting.endTime}
						</p>
						<p className="flex items-center gap-2">
							<MapPin className="size-4 shrink-0" />
							{nextMeeting.location}
						</p>
					</div>
					<div className="space-y-2">
						<p className="text-sm font-medium">議題</p>
						<p className="whitespace-pre-line text-sm text-secondary">{nextMeeting.agenda}</p>
					</div>
					<div className="space-y-2">
						<p className="text-sm">
							出席記録 {recordedCount} / {totalMembers}人
						</p>
						<Progress value={Math.round((recordedCount / Math.max(totalMembers, 1)) * 100)} label="出席記録の進み" />
					</div>
				</Card>
			) : (
				<EmptyState
					icon={<CalendarDays />}
					title="次の全体会はまだありません"
					description="予定に全体会を追加すると、ここに表示されます。"
				/>
			)}

			<section className="space-y-3">
				<h2 className="text-base font-semibold">期限が近い仕事</h2>
				<List
					emptyState={
						<EmptyState
							icon={<ClipboardList />}
							title="未完了の仕事はありません"
							description="全体会で決まった仕事がここに並びます。"
						/>
					}
				>
					{openTasks.map((task) => {
						const owner = members.find((m) => m.id === task.memberId);
						return (
							<ListItem
								key={task.id}
								to={`/tasks/${task.id}`}
								leading={<Media initials={owner?.name ?? "?"} shape="circle" />}
								title={task.title}
								description={`${owner?.name ?? "担当未定"} · 期限 ${formatDate(task.dueDate)}`}
								trailing={<Badge tone={STATUS_TONE[task.status]}>{task.status}</Badge>}
							/>
						);
					})}
				</List>
			</section>
		</>
	);
}
