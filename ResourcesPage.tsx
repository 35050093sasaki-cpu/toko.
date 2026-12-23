import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ExternalLinkIcon, FolderOpenIcon } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "../components/DataTable";
import { PageHeader } from "../components/PageHeader";
import { Button } from "../components/Button";
import { Badge } from "../components/Badge";
import { Input } from "../components/Input";
import { EmptyState } from "../components/EmptyState";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "../components/Select";
import { useResources, useMembers, RESOURCE_KINDS } from "../data";
import type { Resource, ResourceKind } from "../data";

const TONE: Record<ResourceKind, "identity-1" | "identity-2" | "identity-3" | "identity-4" | "identity-5"> = {
  スプレッドシート: "identity-1",
  ドキュメント: "identity-2",
  スライド: "identity-3",
  PDF: "identity-4",
  その他: "identity-5",
};

function formatDate(s: string) {
  return new Date(`${s}T00:00:00`).toLocaleDateString("ja-JP", { year: "numeric", month: "numeric", day: "numeric" });
}

export default function ResourcesPage() {
  const navigate = useNavigate();
  const resources = useResources();
  const members = useMembers();
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("all");

  const rows = useMemo(
    () =>
      resources
        .filter((r) => kind === "all" || r.kind === kind)
        .filter((r) => !query || `${r.title}${r.description}`.includes(query))
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [resources, query, kind],
  );

  const columns: ColumnDef<Resource, unknown>[] = [
    { accessorKey: "title", header: "名前" },
    {
      accessorKey: "kind",
      header: "種類",
      enableSorting: false,
      cell: ({ row }) => <Badge tone={TONE[row.original.kind]}>{row.original.kind}</Badge>,
    },
    { accessorKey: "description", header: "内容", enableSorting: false },
    {
      id: "owner",
      header: "管理者",
      cell: ({ row }) => members.find((m) => m.id === row.original.ownerId)?.name ?? "未定",
    },
    { accessorKey: "updatedAt", header: "更新日", cell: ({ row }) => formatDate(row.original.updatedAt) },
    {
      id: "open",
      header: "",
      enableSorting: false,
      cell: ({ row }) => (
        <a
          href={row.original.url}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="inline-flex items-center gap-1 text-sm text-accent-ink underline"
        >
          開く <ExternalLinkIcon className="size-3.5" />
        </a>
      ),
    },
  ];

  return (
    <div className="space-y-4 md:space-y-6">
      <PageHeader
        title="資料"
        actions={<Button variant="primary" onClick={() => navigate("/resources/new")}>資料を追加</Button>}
      />
      <div className="flex gap-2 overflow-x-auto">
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="資料を検索"
          className="min-w-48"
        />
        <Select value={kind} onValueChange={setKind}>
          <SelectTrigger className="w-auto shrink-0" aria-label="種類で絞り込む">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">すべての種類</SelectItem>
            {RESOURCE_KINDS.map((k) => (
              <SelectItem key={k} value={k}>
                {k}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="overflow-x-auto">
        <DataTable
          columns={columns}
          data={rows}
          getRowHref={(r: Resource) => `/resources/${r.id}/edit`}
          emptyState={
            <EmptyState
              icon={<FolderOpenIcon />}
              title="資料がまだありません"
              description="スプレッドシートやドキュメントのリンクを登録しましょう。"
              action={<Button onClick={() => navigate("/resources/new")}>資料を追加</Button>}
            />
          }
        />
      </div>
    </div>
  );
}
