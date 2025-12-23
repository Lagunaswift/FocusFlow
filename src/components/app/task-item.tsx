
"use client";

import type { Task } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Edit, Trash, Sparkles, CalendarPlus, MoreHorizontal } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import SubTaskList from "./sub-task-list";
import { useWeeklyPlanner } from "./weekly-planner-state-provider";
import { format } from "date-fns";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";


interface TaskItemProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onUpdate: (taskId: string, updates: Partial<Task>) => void;
}

const priorityClasses = {
  High: 'bg-priority-high',
  Medium: 'bg-priority-medium',
  Low: 'bg-priority-low',
};

export default function TaskItem({ task, onEdit, onDelete, onUpdate }: TaskItemProps) {
  const { openReframeDialog } = useWeeklyPlanner();
  const handleToggle = () => {
    onUpdate(task.id, { isCompleted: !task.isCompleted });
  };

  const handleAddToCalendar = () => {
    const googleCalendarUrl = new URL("https://www.google.com/calendar/render");
    googleCalendarUrl.searchParams.append("action", "TEMPLATE");
    googleCalendarUrl.searchParams.append("text", task.title);
    
    // Format date as YYYYMMDD
    const startDate = format(task.dueDate, "yyyyMMdd");
    // Google Calendar's all-day event format is start date and the day after
    const endDate = format(new Date(task.dueDate).setDate(task.dueDate.getDate() + 1), "yyyyMMdd");
    
    googleCalendarUrl.searchParams.append("dates", `${startDate}/${endDate}`);
    if (task.description) {
      googleCalendarUrl.searchParams.append("details", task.description);
    }
    
    window.open(googleCalendarUrl.toString(), "_blank");
  };

  return (
    <Card className={cn(
      "transition-all hover:shadow-lg hover:scale-[1.01] duration-200",
      task.isCompleted ? "bg-muted/60" : priorityClasses[task.priority]
    )}>
      <CardContent className="p-3">
        <div className="flex items-start gap-3">
          <Checkbox
            id={`task-${task.id}`}
            checked={task.isCompleted}
            onCheckedChange={handleToggle}
            className="mt-1 h-5 w-5"
            aria-label={`Mark ${task.title} as complete`}
          />
          <div className="flex-1">
             <label
              htmlFor={`task-${task.id}`}
              className={cn(
                "font-medium leading-snug peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex-1 cursor-pointer",
                task.isCompleted && "line-through text-muted-foreground"
              )}
            >
              {task.title}
            </label>
            {task.description && (
                <p className={cn("text-xs text-muted-foreground", task.isCompleted && "line-through")}>
                    {task.description}
                </p>
            )}
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7 flex-shrink-0">
                <MoreHorizontal className="h-4 w-4" />
                <span className="sr-only">More options</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(task)}>
                <Edit className="mr-2 h-4 w-4" />
                <span>Edit</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => openReframeDialog(task)}>
                <Sparkles className="mr-2 h-4 w-4" />
                <span>Reframe</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleAddToCalendar}>
                <CalendarPlus className="mr-2 h-4 w-4" />
                <span>Add to Calendar</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDelete(task.id)} className="text-destructive">
                <Trash className="mr-2 h-4 w-4" />
                <span>Delete</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {(task.subTasks?.length > 0) && (
          <Accordion type="single" collapsible className="w-full mt-1">
            <AccordionItem value="subtasks" className="border-b-0">
              <AccordionTrigger className="text-xs py-0 -ml-2 h-6 justify-start gap-1">
                <span>{task.subTasks.filter(st => st.isCompleted).length} / {task.subTasks.length} subtasks</span>
              </AccordionTrigger>
              <AccordionContent className="pb-1">
                <SubTaskList task={task} onUpdate={onUpdate} />
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        )}
      </CardContent>
    </Card>
  );
}
