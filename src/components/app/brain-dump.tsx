
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles, BrainCircuit, Save } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { useWeeklyPlanner } from "./weekly-planner-state-provider";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "../ui/card";

export default function BrainDumpComponent() {
  const { brainDump, handleBrainDumpSave, handleConvertToTask } = useWeeklyPlanner();
  const [content, setContent] = useState(brainDump?.content || '');
  const { toast } = useToast();

  useEffect(() => {
    if (brainDump) {
      setContent(brainDump.content);
    }
  }, [brainDump]);
  
  useEffect(() => {
    // When brainDump content changes from an external source (like AI assistant), update local state
    if(brainDump && brainDump.content !== content) {
        setContent(brainDump.content);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[brainDump?.content])

  const onSave = () => {
    if (brainDump) {
      handleBrainDumpSave(content);
      toast({ title: "Brain dump saved!", duration: 2000 });
    }
  };
  
  const onConvert = () => {
    if(content.trim() === '') {
        toast({ variant: 'destructive', title: 'Brain dump is empty', description: 'Write something before using the AI assistant.'});
        return;
    }
    handleConvertToTask(content);
    // We no longer clear content, as the user might want to extract multiple tasks
  }
  
  if (!brainDump) {
    return (
        <Card className="flex flex-col h-full bg-card/50">
            <CardHeader>
                <CardTitle>Loading...</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="animate-pulse">
                    <div className="h-64 bg-muted rounded-md"></div>
                    <div className="flex gap-2 mt-2">
                        <div className="h-10 bg-muted rounded-md w-24"></div>
                        <div className="h-10 bg-muted rounded-md flex-1"></div>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
  }

  return (
    <Card className="flex flex-col h-full bg-card/50">
        <CardHeader>
            <p className="text-sm text-muted-foreground mb-2 px-2">A dedicated, non-judgmental space to gently externalize thoughts, ideas, or feelings as they arise. This helps to offload your mind, reduce mental clutter, and create clarity. When you feel ready, our AI assistant can help you transform these insights into actionable tasks, at your own pace.</p>
        </CardHeader>
        <CardContent className="p-2 flex-1 flex flex-col">
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onBlur={onSave}
            className="flex-1 text-base bg-background min-h-[400px] rounded-xl"
            placeholder="What's on your mind? Your companion is here to listen... 🐾"
          />
      </CardContent>
       <CardFooter className="p-2">
          <div className="flex items-center gap-2 w-full">
            <Button onClick={onSave} size="sm" variant="secondary" className="grow-0">
              <Save className="mr-2 h-4 w-4" /> Save
            </Button>
            <Button onClick={onConvert} className="flex-1" size="sm">
              <Sparkles className="mr-2 h-4 w-4" /> Make it a Task
            </Button>
          </div>
       </CardFooter>
    </Card>
  );
}
