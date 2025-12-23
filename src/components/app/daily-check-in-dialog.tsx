
"use client";

import { useWeeklyPlanner } from "./weekly-planner-state-provider";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import EnergyLogger from "./energy-logger";

export function DailyCheckInDialog() {
  const { isCheckInDialogOpen, setIsCheckInDialogOpen } = useWeeklyPlanner();

  return (
    <Dialog open={isCheckInDialogOpen} onOpenChange={setIsCheckInDialogOpen}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Daily Check-in</DialogTitle>
          <DialogDescription>
            Take a moment to check in with yourself. How are you feeling right now?
          </DialogDescription>
        </DialogHeader>
        <div className="p-2">
            <EnergyLogger />
        </div>
      </DialogContent>
    </Dialog>
  );
}
