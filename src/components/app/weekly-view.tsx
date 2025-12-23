"use client";

import { isSameDay } from "date-fns";
import type { Task } from "@/lib/types";
import DayColumn from "./day-column";

interface WeeklyViewProps {
  weekDays: Date[];
  tasks: Task[];
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onUpdateTask: (taskId: string, updates: Partial<Task>) => void;
}

export default function WeeklyView({ weekDays, tasks, onEditTask, onDeleteTask, onUpdateTask }: WeeklyViewProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4">
      {weekDays.map((day) => {
        const dayTasks = tasks.filter((task) =>
          isSameDay(task.dueDate, day)
        );
        return (
          <DayColumn
            key={day.toISOString()}
            day={day}
            tasks={dayTasks}
            onEditTask={onEditTask}
            onDeleteTask={onDeleteTask}
            onUpdateTask={onUpdateTask}
          />
        );
      })}
    </div>
  );
}
