"use client";

import { format } from "date-fns";
import type { Task } from "@/lib/types";
import TaskItem from "./task-item";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface DayColumnProps {
  day: Date;
  tasks: Task[];
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onUpdateTask: (taskId: string, updates: Partial<Task>) => void;
}

export default function DayColumn({ day, tasks, onEditTask, onDeleteTask, onUpdateTask }: DayColumnProps) {
  const completedTasks = tasks.filter(t => t.isCompleted).length;
  const totalTasks = tasks.length;
  const progress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  return (
    <Card className="flex flex-col h-full bg-card/50">
      <CardHeader className="p-3">
        <CardTitle className="text-base font-headline text-center">
          <span className="block">{format(day, "eee")}</span>
          <span className="text-2xl">{format(day, "d")}</span>
        </CardTitle>
        {totalTasks > 0 && (
           <div className="flex items-center gap-2 pt-1">
             <Progress value={progress} className="h-2 flex-1" />
             <span className="text-xs text-muted-foreground">{completedTasks}/{totalTasks}</span>
           </div>
        )}
      </CardHeader>
      <CardContent className="p-2 flex-1 space-y-2 overflow-y-auto">
        {tasks.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            onEdit={onEditTask}
            onDelete={onDeleteTask}
            onUpdate={onUpdateTask}
          />
        ))}
         {tasks.length === 0 && (
          <div className="text-center text-sm text-muted-foreground pt-8 pb-4 px-2">
            <p className="italic">All clear! ✨</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
