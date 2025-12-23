
"use client";

import { useMemo } from "react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Plus, ChevronLeft, ChevronRight, Loader2, Calendar as CalendarIcon, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { TaskForm } from "./task-form";
import WeeklyView from "./weekly-view";
import { Progress } from "@/components/ui/progress";
import { useWeeklyPlanner } from "./weekly-planner-state-provider";
import { SidebarTrigger } from "../ui/sidebar";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";
import { ReframeTaskDialog } from "./reframe-task-dialog";
import type { TaskType } from "@/lib/types";


const alertTitles = {
    gentle: [
        "A Quick Heads-Up",
        "On Your Horizon",
        "Let's Get Ready",
    ],
    assertive: [
        "Task Identified",
        "Mission Briefing",
        "No Excuses",
    ],
    extreme_assertive: [
        "Incoming Transmission",
        "Targets Acquired",
        "No Time For Weakness",
    ]
};

const multipleTaskMessages = {
    gentle: (taskCount: number) => [
        `You have **${taskCount} tasks** approaching in the next few days. Remember, breaking them down makes them easier to tackle, and you don't have to do it all at once!`,
        `A few things are coming up! You have **${taskCount} tasks** on the horizon. Let's take a look together and keep that incredible momentum going.`,
        `Your week has **${taskCount} tasks** coming into focus. Take a deep breath, and let's plan how to approach them one by one.`,
    ],
    assertive: (taskCount: number) => [
        `You've got **${taskCount} tasks** incoming. Don't just stare at the list. Execute. One by one. Go.`,
        `**${taskCount} objectives** are on your radar. Time to strategize and dominate. No shortcuts.`,
        `The week demands action. You have **${taskCount} tasks**. Stop thinking, start doing.`,
    ],
    extreme_assertive: (taskCount: number) => [
        `You have **${taskCount} incoming targets**. Don't get comfortable. Time to get after it. Stay hard!`,
        `**${taskCount} objectives** on the board. One at a time, total domination. Who's gonna carry the boats?!`,
        `The list says **${taskCount} tasks**. Your job is to make that list your trophy. No excuses.`,
    ]
};

const singleTaskMessages = {
    gentle: (taskType: TaskType | 'General', title: string) => {
        const messages: Record<TaskType | 'General', string> = {
          Health: `A quick note: **${title}** is approaching. Prioritizing your well-being is a powerful step!`,
          Work: `On your radar: **${title}** is due soon. Let's get that brilliant brain ready to tackle it!`,
          Personal: `Just a friendly reminder: **${title}** is coming up. Taking care of yourself is key to a balanced day!`,
          Learning: `Heads up! **${title}** is on the horizon. Get ready to expand your amazing mind!`,
          Social: `A little nudge: **${title}** is approaching. Connecting with others is a wonderful way to recharge!`,
          Finance: `On your radar: **${title}** is due soon. You're taking great steps for your financial peace of mind.`,
          Appointments: `Heads up! Your appointment for **${title}** is coming up. You've got this!`,
          Chores: `A quick note: **${title}** is on the list. Getting it done will feel great!`,
          General: `Just a quick note: **${title}** is coming up soon. Taking a moment to think about it can ease the way.`,
        };
        return messages[taskType] || messages.General;
    },
    assertive: (taskType: TaskType | 'General', title: string) => {
        const messages: Record<TaskType | 'General', string> = {
          Health: `Your health objective is **${title}**. This isn't optional. Execute.`,
          Work: `The mission is **${title}**. Don't procrastinate, dominate.`,
          Personal: `Personal goal: **${title}**. Stop waiting for the right moment. The moment is now.`,
          Learning: `Intel brief: **${title}**. Acquire knowledge. No excuses.`,
          Social: `Engagement protocol: **${title}**. It's a task. Complete it.`,
          Finance: `Financial target: **${title}**. Handle it.`,
          Appointments: `Appointment: **${title}**. Be there. On time.`,
          Chores: `Domestic op: **${title}**. Get it done.`,
          General: `Task incoming: **${title}**. Don't think about it. Do it.`,
        };
        return messages[taskType] || messages.General;
    },
    extreme_assertive: (taskType: TaskType | 'General', title: string) => {
         const messages: Record<TaskType | 'General', string> = {
          Health: `Your body is not a request, it's an order. Your objective: **${title}**. Execute.`,
          Work: `The mission is **${title}**. They think you're gonna fail. Prove them wrong.`,
          Personal: `Personal goal: **${title}**. Don't talk about it. Be about it. Get it done.`,
          Learning: `Intel brief: **${title}**. Get smarter. Get harder. Outwork your own ignorance.`,
          Social: `Engagement protocol: **${title}**. Don't be a ghost. Be a presence. Handle it.`,
          Finance: `Financial target: **${title}**. Attack it. Destroy it. Own your future.`,
          Appointments: `Appointment: **${title}**. This is a checkpoint. Hit it and move on.`,
          Chores: `Domestic op: **${title}**. Your environment reflects your mind. Make it a fortress.`,
          General: `Target acquired: **${title}**. Time to go to war with this task.`,
        };
        return messages[taskType] || messages.General;
    }
}


export default function WeeklyPlanner() {
  const { 
    tasks, 
    week,
    currentDate,
    loading,
    isAiLoading,
    isFormOpen,
    selectedTask,
    weeklyProgress,
    upcomingTasks,
    isReframeDialogOpen,
    taskToReframe,
    closeReframeDialog,
    handleDateSelect,
    changeWeek,
    setIsFormOpen,
    setSelectedTask,
    handleTaskSave,
    handleTaskDelete,
    handleTaskUpdate,
    motivationMode,
   } = useWeeklyPlanner();

   const upcomingTaskAlert = useMemo(() => {
    if (upcomingTasks.length === 0) {
      return null;
    }
    
    const currentTitles = alertTitles[motivationMode] || alertTitles.gentle;
    const title = currentTitles[Math.floor(Math.random() * currentTitles.length)];
    
    let description = "";

    if (upcomingTasks.length === 1) {
      const task = upcomingTasks[0];
      const taskType = task.taskType || 'General';
      const messageGenerator = singleTaskMessages[motivationMode] || singleTaskMessages.gentle;
      description = messageGenerator(taskType, task.title);

    } else {
      const messageOptions = (multipleTaskMessages[motivationMode] || multipleTaskMessages.gentle)(upcomingTasks.length);
      description = messageOptions[Math.floor(Math.random() * messageOptions.length)];
    }
    
    // A simple way to parse the markdown-like bolding for JSX
    const descriptionParts = description.split('**');

    return {
        title,
        description: (
          <span>
            {descriptionParts.map((part, index) => 
              index % 2 === 1 ? <strong key={index}>{part}</strong> : part
            )}
          </span>
        )
    };
  }, [upcomingTasks, motivationMode]);

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex items-center justify-center p-2 md:p-4 gap-2 border-b">
          <div className="flex items-center gap-1 md:gap-2">
            <Button variant="ghost" size="icon" onClick={() => changeWeek('prev')}><ChevronLeft /></Button>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" className="text-base md:text-xl font-headline w-36 md:w-52 text-center">
                  <CalendarIcon className="mr-2 h-4 w-4 md:h-5 md:w-5" />
                  <span className="hidden sm:inline">{format(week.start, 'MMM d')} - {format(week.end, 'MMM d, yyyy')}</span>
                  <span className="sm:hidden">{format(week.start, 'MMM d')} - {format(week.end, 'd')}</span>
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="center">
                <Calendar
                  mode="single"
                  selected={currentDate}
                  onSelect={(date) => {
                    handleDateSelect(date);
                    // This is a bit of a hack to close the popover after date selection
                    document.body.click();
                  }}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            <Button variant="ghost" size="icon" onClick={() => changeWeek('next')}><ChevronRight /></Button>
          </div>
          <div className="flex items-center gap-2 absolute right-2 md:right-4">
            <Button size="sm" className="px-2 sm:px-4" onClick={() => { setSelectedTask(null); setIsFormOpen(true); }}>
              <Plus className="mr-0 h-4 w-4 sm:mr-2" /> <span className="hidden sm:inline">New Task</span>
            </Button>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-2 sm:p-6">
          <div className="flex flex-col gap-6">
            {upcomingTaskAlert && (
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>{upcomingTaskAlert.title}</AlertTitle>
                <AlertDescription>
                  {upcomingTaskAlert.description}
                </AlertDescription>
              </Alert>
            )}
             <Card>
                <CardHeader className="flex flex-row items-center justify-between p-4">
                    <CardTitle className="text-lg">Weekly Progress</CardTitle>
                    <span className="text-sm font-medium text-muted-foreground">{Math.round(weeklyProgress)}% complete</span>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                    <Progress value={weeklyProgress} />
                </CardContent>
            </Card>
            {(loading || isAiLoading) ? <Loader2 className="animate-spin m-auto" /> : 
              <WeeklyView 
                weekDays={week.days} 
                tasks={tasks}
                onEditTask={(task) => { setSelectedTask(task); setIsFormOpen(true); }}
                onDeleteTask={handleTaskDelete}
                onUpdateTask={handleTaskUpdate}
              />
            }
          </div>
        </div>

        <TaskForm
          isOpen={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          onSave={handleTaskSave}
          task={selectedTask}
          currentWeek={week}
        />
        <ReframeTaskDialog
            isOpen={isReframeDialogOpen}
            onClose={closeReframeDialog}
            task={taskToReframe}
        />
    </div>
  );
}
