
"use client"

import { useWeeklyPlanner } from "./weekly-planner-state-provider";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';
import { format } from 'date-fns';
import { Target, Smile, CloudRain, Zap, Lightbulb, Loader2 } from "lucide-react";
import { Button } from "../ui/button";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";


const chartConfigs = {
  energy: {
    label: "Energy",
    color: "hsl(var(--chart-1))",
    icon: Zap,
  },
  mood: {
    label: "Mood",
    color: "hsl(var(--chart-2))",
    icon: Smile,
  },
  stress: {
    label: "Stress",
    color: "hsl(var(--chart-3))",
    icon: CloudRain,
  },
  focus: {
    label: "Focus",
    color: "hsl(var(--chart-4))",
    icon: Target,
  },
};

const SingleMetricChart = ({ metric, title, data }) => {
  const config = { [metric]: chartConfigs[metric] };
  const Icon = chartConfigs[metric].icon;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Icon className="h-5 w-5" style={{ color: config[metric].color }} />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="min-h-[150px] w-full">
          <LineChart
            accessibilityLayer
            data={data}
            margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="timestamp"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => value}
            />
            <YAxis 
              domain={[0, 10]} 
              width={20} 
              tickFormatter={(value) => [0, 5, 10].includes(value) ? value : ''}
              ticks={[0, 5, 10]}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="line" nameKey={metric} hideLabel />}
            />
            <Line
              dataKey={metric}
              type="monotone"
              stroke={config[metric].color}
              strokeWidth={2}
              dot={true}
              connectNulls
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}


export default function EnergyChart() {
    const { energyLogs, loading, handleAnalyzePatterns, isInsightLoading, aiInsight } = useWeeklyPlanner();

    const formattedData = energyLogs
      .map(log => {
        const timestampDate = log.timestamp instanceof Date ? log.timestamp : new Date(log.timestamp);
        return {
          timestamp: format(timestampDate, 'HH:mm'),
          originalTimestamp: timestampDate.getTime(),
          energy: log.energy ?? null,
          mood: log.mood ?? null,
          stress: log.stress ?? null,
          focus: log.focus ?? null,
        }
      })
      .sort((a,b) => a.originalTimestamp - b.originalTimestamp);

    if (loading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Energy Levels Over Time</CardTitle>
                    <CardDescription>Loading your energy trends...</CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-center h-48">
                    <p className="text-muted-foreground">Loading data...</p>
                </CardContent>
            </Card>
        );
    }

    if (energyLogs.length < 2) {
        return (
             <Card>
                <CardHeader>
                    <CardTitle>Energy Levels Over Time</CardTitle>
                    <CardDescription>Log your energy multiple times to see your trends here.</CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-center h-48">
                    <p className="text-muted-foreground">Not enough data to display charts.</p>
                </CardContent>
            </Card>
        )
    }

    return (
      <div className="flex flex-col gap-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <SingleMetricChart metric="energy" title="Energy Levels" data={formattedData} />
          <SingleMetricChart metric="mood" title="Mood Levels" data={formattedData} />
          <SingleMetricChart metric="stress" title="Stress Levels" data={formattedData} />
          <SingleMetricChart metric="focus" title="Focus Levels" data={formattedData} />
        </div>
        <Card>
            <CardHeader className="flex-row items-center justify-between">
                <CardTitle>Get an AI Insight</CardTitle>
                 <Button onClick={handleAnalyzePatterns} disabled={isInsightLoading}>
                    {isInsightLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Lightbulb className="mr-2 h-4 w-4" />}
                    Analyze Patterns
                </Button>
            </CardHeader>
            {aiInsight && (
            <CardContent>
                <Alert>
                    <Lightbulb className="h-4 w-4" />
                    <AlertTitle>AI Observation</AlertTitle>
                    <AlertDescription>
                        {aiInsight}
                    </AlertDescription>
                </Alert>
            </CardContent>
            )}
        </Card>
      </div>
    );
}
