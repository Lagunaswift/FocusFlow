"use client";

import type { Task } from "@/lib/types";
import TaskItem from "./task-item";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Sun } from 'lucide-react';
import { useWeeklyPlanner } from "./weekly-planner-state-provider";

export default function TodaysFocus() {
  const { todaysTasks, setSelectedTask, setIsFormOpen, handleTaskDelete, handleTaskUpdate } = useWeeklyPlanner();
  const tasks = todaysTasks;
  const completedCount = tasks.filter(t => t.isCompleted).length;

  const onEditTask = (task: Task) => {
    setSelectedTask(task);
    setIsFormOpen(true);
  }
  
  return (
    <Card className="flex flex-col bg-card/50 rounded-xl border-primary/10 shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 font-headline text-base">
          <Sun className="text-amber-500 h-4 w-4" />
          Today's Focus
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 space-y-2 overflow-y-auto p-2 min-h-[100px]">
        {tasks.length > 0 ? (
          tasks.map(task => (
            <TaskItem
              key={task.id}
              task={task}
              onEdit={onEditTask}
              onDelete={handleTaskDelete}
              onUpdate={handleTaskUpdate}
            />
          ))
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-3">
            <p className="text-xs">Clear skies ahead! Add a task to get started.</p>
          </div>
        )}
      </CardContent>
       {tasks.length > 0 && (
         <div className="p-2 border-t border-border/50 text-xs text-muted-foreground">
          {completedCount} of {tasks.length} completed
        </div>
      )}
    </Card>
  );
}
