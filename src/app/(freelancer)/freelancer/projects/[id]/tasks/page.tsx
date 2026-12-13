"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Circle } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { LoadingState } from "@/components/shared/StatusState";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import type { TaskItem } from "@/types";

export default function FreelancerTaskChecklistPage() {
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getProject("proj-1").then((p) => {
      setTasks(p.tasks);
      setLoading(false);
    });
  }, []);

  const toggleTask = (id: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  };

  return (
    <AppShell role="freelancer" title="Task Checklist" subtitle="AI Client Onboarding Portal">
      {loading ? (
        <LoadingState rows={3} />
      ) : (
        <Card>
          <CardContent className="divide-y divide-slate-100 p-0">
            {tasks.map((task) => (
              <button
                key={task.id}
                type="button"
                onClick={() => toggleTask(task.id)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  {task.completed ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                  ) : (
                    <Circle className="h-5 w-5 text-slate-300 shrink-0" />
                  )}
                  <div>
                    <p className={`text-sm font-medium ${task.completed ? "line-through text-slate-400" : "text-slate-900"}`}>
                      {task.title}
                    </p>
                    <p className="text-xs text-slate-500">{task.assignee} • Due {task.dueDate}</p>
                  </div>
                </div>
                <Badge variant={task.priority === "high" ? "warning" : "default"}>
                  {task.priority}
                </Badge>
              </button>
            ))}
          </CardContent>
        </Card>
      )}
    </AppShell>
  );
}
