import Link from "next/link";
import { Award, ChevronRight, FolderKanban, MessageSquare, Users } from "lucide-react";
import { EmptyState } from "./StatusState";
export type Activity = { label: string; href: string; happened_at: string };
export function ActivityTimeline({ items, timeline = false }: { items: Activity[]; timeline?: boolean }) {
  return items.length ? (
    <ol className={timeline ? "ws-feed ws-timeline" : "ws-feed"}>
      {items.slice(0, timeline ? 20 : 4).map((e, i) => {
        const Icon = /message/i.test(e.label)
          ? MessageSquare
          : e.href.includes("projects")
            ? FolderKanban
            : e.href.includes("assessments")
              ? Award
              : Users;
        return (
          <li key={e.href + e.happened_at + i}>
            <Link href={e.href}>
              <Icon />
              <div>
                <span>{e.label}</span>
                <time dateTime={e.happened_at}>
                  {new Date(e.happened_at).toLocaleString("en-US", {
                    month: "short",
                    day: "numeric",
                    ...(e.happened_at.includes("T")
                      ? { hour: "numeric", minute: "2-digit" }
                      : { timeZone: "UTC" }),
                  })}
                </time>
              </div>
              <ChevronRight />
            </Link>
          </li>
        );
      })}
    </ol>
  ) : (
    <EmptyState title="No recorded activity" description="New updates will appear here." />
  );
}
