
"use client";

import EnergyChart from "@/components/app/energy-chart";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useWeeklyPlanner } from "@/components/app/weekly-planner-state-provider";
import TamagotchiWidget from "@/components/app/tamagotchi-widget";
import { Coins } from "lucide-react";


export default function DashboardPage() {
    const { weeklyProgress, tamagotchiState } = useWeeklyPlanner();

    return (
        <div className="flex-1 overflow-y-auto p-2 sm:p-6 relative">
            <div className="flex flex-col gap-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between p-4">
                        <CardTitle className="text-lg">Your Companion</CardTitle>
                        <div className="flex items-center gap-2 text-lg font-bold text-yellow-500">
                           <Coins className="h-6 w-6" />
                           <span>{tamagotchiState?.coins ?? 0}</span>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                         <TamagotchiWidget />
                    </CardContent>
                </Card>
                <EnergyChart />
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between p-4">
                        <CardTitle className="text-lg">Weekly Progress</CardTitle>
                        <span className="text-sm font-medium text-muted-foreground">{Math.round(weeklyProgress)}% complete</span>
                    </CardHeader>
                    <CardContent className="px-4 pb-4">
                        <Progress value={weeklyProgress} />
                    </CardContent>
                </Card>
            </div>
        </div>
  );
}
