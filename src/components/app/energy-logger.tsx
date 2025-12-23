
"use client";

import { useState } from "react";
import { useWeeklyPlanner } from "./weekly-planner-state-provider";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "../ui/card";
import { Button } from "../ui/button";
import { Label } from "../ui/label";
import { Slider } from "../ui/slider";
import { Zap, Smile, CloudRain, Target } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function EnergyLogger() {
    const { handleEnergyLogSave } = useWeeklyPlanner();
    const [energy, setEnergy] = useState(5);
    const [mood, setMood] = useState(5);
    const [stress, setStress] = useState(5);
    const [focus, setFocus] = useState(5);
    const { toast } = useToast();

    const handleSubmit = () => {
        handleEnergyLogSave({
            energy,
            mood,
            stress,
            focus,
            timestamp: new Date(),
        });
        toast({ title: "Energy levels logged!", description: "Thanks for checking in with yourself." });
    };

    return (
        <Card className="bg-card/50">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 font-headline text-base">
                    <Zap className="text-yellow-500" />
                    Check-in on yourself
                </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
                <div className="space-y-2">
                    <div className="flex justify-between items-center">
                        <Label htmlFor="energy" className="flex items-center gap-2 text-sm"><Zap className="h-4 w-4" /> Energy</Label>
                        <span className="w-6 text-center text-sm font-medium text-muted-foreground">{energy}</span>
                    </div>
                    <Slider id="energy" value={[energy]} max={10} step={1} onValueChange={(value) => setEnergy(value[0])} />
                </div>
                <div className="space-y-2">
                    <div className="flex justify-between items-center">
                        <Label htmlFor="mood" className="flex items-center gap-2 text-sm"><Smile className="h-4 w-4" /> Mood</Label>
                         <span className="w-6 text-center text-sm font-medium text-muted-foreground">{mood}</span>
                    </div>
                    <Slider id="mood" value={[mood]} max={10} step={1} onValueChange={(value) => setMood(value[0])} />
                </div>
                <div className="space-y-2">
                    <div className="flex justify-between items-center">
                        <Label htmlFor="stress" className="flex items-center gap-2 text-sm"><CloudRain className="h-4 w-4" /> Stress</Label>
                         <span className="w-6 text-center text-sm font-medium text-muted-foreground">{stress}</span>
                    </div>
                    <Slider id="stress" value={[stress]} max={10} step={1} onValueChange={(value) => setStress(value[0])} />
                </div>
                 <div className="space-y-2">
                    <div className="flex justify-between items-center">
                        <Label htmlFor="focus" className="flex items-center gap-2 text-sm"><Target className="h-4 w-4" /> Focus</Label>
                         <span className="w-6 text-center text-sm font-medium text-muted-foreground">{focus}</span>
                    </div>
                    <Slider id="focus" value={[focus]} max={10} step={1} onValueChange={(value) => setFocus(value[0])} />
                </div>
            </CardContent>
            <CardFooter className="p-2">
                <Button onClick={handleSubmit} size="sm" className="w-full">Log Check-in</Button>
            </CardFooter>
        </Card>
    )
}
