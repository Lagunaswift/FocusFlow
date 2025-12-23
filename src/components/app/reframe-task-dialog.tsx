"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Loader2, Sparkles } from "lucide-react";
import type { Task } from "@/lib/types";
import { reframeTask } from "@/ai/flows/reframe-task-flow";
import { useWeeklyPlanner } from "./weekly-planner-state-provider";

interface ReframeTaskDialogProps {
  isOpen: boolean;
  onClose: () => void;
  task: Task | null;
}

export function ReframeTaskDialog({ isOpen, onClose, task }: ReframeTaskDialogProps) {
  const { handleTaskUpdate } = useWeeklyPlanner();
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && task) {
      const fetchSuggestions = async () => {
        setIsLoading(true);
        setError(null);
        setSuggestions([]);
        try {
          const result = await reframeTask({ taskTitle: task.title });
          setSuggestions(result.suggestions);
        } catch (err) {
          console.error("Error reframing task:", err);
          setError("Sorry, I couldn't come up with suggestions right now. Please try again.");
        } finally {
          setIsLoading(false);
        }
      };
      fetchSuggestions();
    }
  }, [isOpen, task]);
  
  const handleSelectSuggestion = (suggestion: string) => {
    if (task) {
      handleTaskUpdate(task.id, { title: suggestion });
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="text-primary" /> Reframe Task
          </DialogTitle>
          <DialogDescription>
            Let's find a less overwhelming way to think about this task. Original: "{task?.title}"
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          {isLoading && (
            <div className="flex items-center justify-center space-x-2">
              <Loader2 className="h-6 w-6 animate-spin" />
              <p>Thinking of some ideas...</p>
            </div>
          )}
          {error && <p className="text-destructive text-center">{error}</p>}
          {!isLoading && !error && (
            <div className="flex flex-col space-y-2">
              {suggestions.map((suggestion, index) => (
                <Button key={index} variant="outline" onClick={() => handleSelectSuggestion(suggestion)}>
                  {suggestion}
                </Button>
              ))}
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
