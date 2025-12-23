"use client";

import { useState } from 'react';
import type { Task, SubTask } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Plus, Trash } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SubTaskListProps {
  task: Task;
  onUpdate: (taskId: string, updates: Partial<Task>) => void;
}

export default function SubTaskList({ task, onUpdate }: SubTaskListProps) {
  const [newSubTaskText, setNewSubTaskText] = useState('');

  const handleSubTaskToggle = (subTaskId: string) => {
    const updatedSubTasks = task.subTasks.map(st =>
      st.id === subTaskId ? { ...st, isCompleted: !st.isCompleted } : st
    );
    onUpdate(task.id, { subTasks: updatedSubTasks });
  };

  const handleAddSubTask = () => {
    if (newSubTaskText.trim() === '') return;
    const newSubTask: SubTask = {
      id: crypto.randomUUID(),
      text: newSubTaskText.trim(),
      isCompleted: false,
    };
    const updatedSubTasks = [...task.subTasks, newSubTask];
    onUpdate(task.id, { subTasks: updatedSubTasks });
    setNewSubTaskText('');
  };
  
  const handleDeleteSubTask = (subTaskId: string) => {
    const updatedSubTasks = task.subTasks.filter(st => st.id !== subTaskId);
    onUpdate(task.id, { subTasks: updatedSubTasks });
  };

  return (
    <div className="space-y-2 pl-4">
      {task.subTasks.map(subTask => (
        <div key={subTask.id} className="flex items-center gap-2 group">
          <Checkbox
            id={`subtask-${subTask.id}`}
            checked={subTask.isCompleted}
            onCheckedChange={() => handleSubTaskToggle(subTask.id)}
            aria-label={`Mark ${subTask.text} as complete`}
          />
          <label
            htmlFor={`subtask-${subTask.id}`}
            className={cn(
                "text-sm flex-1 cursor-pointer", 
                subTask.isCompleted && "line-through text-muted-foreground"
            )}
          >
            {subTask.text}
          </label>
          <Button variant="ghost" size="icon" className="h-5 w-5 opacity-0 group-hover:opacity-100" onClick={() => handleDeleteSubTask(subTask.id)}>
              <Trash className="h-3 w-3"/>
          </Button>
        </div>
      ))}
      <div className="flex items-center gap-2 pt-1">
        <Input
          type="text"
          value={newSubTaskText}
          onChange={e => setNewSubTaskText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAddSubTask()}
          placeholder="Add a sub-task"
          className="h-7 text-sm"
        />
        <Button size="sm" onClick={handleAddSubTask}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
