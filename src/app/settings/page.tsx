
"use client";

import { useWeeklyPlanner } from "@/components/app/weekly-planner-state-provider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export default function SettingsPage() {
    const { motivationMode, setMotivationMode } = useWeeklyPlanner();

    return (
        <>
            <header className="flex items-center justify-between p-2 md:p-4 border-b gap-2 bg-background">
                <div className="flex items-center gap-2">
                    <h1 className="text-2xl md:text-3xl font-headline text-foreground/90">Settings</h1>
                </div>
            </header>
            <div className="flex-1 overflow-y-auto p-2 sm:p-6">
                <div className="mx-auto max-w-2xl h-full">
                   <Card>
                        <CardHeader>
                            <CardTitle>Communication Style</CardTitle>
                            <CardDescription>
                                Choose the tone of voice for reminders and feedback from the app.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <RadioGroup
                                value={motivationMode}
                                onValueChange={(value) => setMotivationMode(value as 'gentle' | 'assertive' | 'extreme_assertive')}
                                className="grid grid-cols-1 gap-4"
                            >
                                <Label htmlFor="gentle-mode" className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 cursor-pointer">
                                    <RadioGroupItem value="gentle" id="gentle-mode" className="translate-y-0.5" />
                                    <div className="flex-1 space-y-1">
                                        <p className="font-semibold">Gentle</p>
                                        <p className="text-sm text-muted-foreground">
                                           A supportive, friendly, and encouraging tone.
                                        </p>
                                    </div>
                                </Label>
                                <Label htmlFor="assertive-mode" className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 cursor-pointer">
                                    <RadioGroupItem value="assertive" id="assertive-mode" className="translate-y-0.5" />
                                    <div className="flex-1 space-y-1">
                                        <p className="font-semibold">Assertive</p>
                                        <p className="text-sm text-muted-foreground">
                                           A more direct, firm, and action-oriented style.
                                        </p>
                                    </div>
                                </Label>
                                <Label htmlFor="extreme-mode" className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 cursor-pointer">
                                    <RadioGroupItem value="extreme_assertive" id="extreme-mode" className="translate-y-0.5" />
                                    <div className="flex-1 space-y-1">
                                        <p className="font-semibold">Extreme</p>
                                        <p className="text-sm text-muted-foreground">
                                            It's like having David Goggins kicking down your door
                                        </p>
                                    </div>
                                </Label>
                            </RadioGroup>
                        </CardContent>
                   </Card>
                </div>
            </div>
        </>
    );
}
