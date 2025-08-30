import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Play, Pause, Square, RotateCcw } from "lucide-react";
import { useTimer } from "@/hooks/useTimer";
import { ActivityType, ACTIVITY_CONFIGS, formatTimerDisplay } from "@/lib/types";
import { cn } from "@/lib/utils";

interface TimerProps {
  className?: string;
}

export function Timer({ className }: TimerProps) {
  const { timerState, startTimer, pauseTimer, resumeTimer, stopTimer, resetTimer, setActivity } = useTimer();
  const [goalHours, setGoalHours] = useState(2);
  const [goalMinutes, setGoalMinutes] = useState(0);

  const handleActivitySelect = (activity: ActivityType) => {
    setActivity(activity);
  };

  const handleStartStop = () => {
    if (timerState.isRunning) {
      stopTimer();
    } else if (timerState.isPaused) {
      resumeTimer();
    } else {
      const goalTime = goalHours * 60 + goalMinutes;
      startTimer(timerState.activity, goalTime > 0 ? goalTime : undefined);
    }
  };

  const progress = timerState.goalTime 
    ? Math.min(timerState.elapsedTime / timerState.goalTime, 1) 
    : 0;

  const circumference = 2 * Math.PI * 45;
  const offset = circumference - (progress * circumference);

  return (
    <Card className={cn("p-8", className)} data-testid="timer-card">
      <CardContent className="text-center space-y-6">
        <h3 className="text-xl font-semibold text-foreground">Active Timer</h3>
        
        {/* Activity Selection */}
        <div className="flex flex-wrap gap-3 justify-center">
          {Object.entries(ACTIVITY_CONFIGS).map(([key, config]) => {
            const activity = key as ActivityType;
            const isSelected = timerState.activity === activity;
            
            return (
              <Badge
                key={activity}
                variant={isSelected ? "default" : "outline"}
                className={cn(
                  "px-4 py-2 cursor-pointer transition-all",
                  isSelected && "ring-2 ring-offset-2 ring-primary"
                )}
                style={{
                  backgroundColor: isSelected ? config.color : undefined,
                  color: isSelected ? 'white' : config.color,
                  borderColor: config.color
                }}
                onClick={() => handleActivitySelect(activity)}
                data-testid={`button-activity-${activity}`}
              >
                <i className={`${config.icon} mr-2`} />
                {config.name}
              </Badge>
            );
          })}
        </div>

        {/* Timer Display */}
        <div className="relative mx-auto w-64 h-64">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle 
              cx="50" 
              cy="50" 
              r="45" 
              fill="none" 
              stroke="hsl(var(--muted))" 
              strokeWidth="6"
            />
            <circle 
              cx="50" 
              cy="50" 
              r="45" 
              fill="none" 
              stroke="hsl(var(--primary))" 
              strokeWidth="6"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              className="transition-all duration-300"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-4xl font-bold text-foreground mb-2" data-testid="text-timer-display">
              {formatTimerDisplay(timerState.elapsedTime)}
            </div>
            <div className="text-sm text-muted-foreground" data-testid="text-current-activity">
              {ACTIVITY_CONFIGS[timerState.activity].name} Session
            </div>
            {timerState.goalTime && (
              <div className="text-xs text-muted-foreground mt-1" data-testid="text-timer-goal">
                Goal: {formatTimerDisplay(timerState.goalTime)}
              </div>
            )}
          </div>
        </div>

        {/* Timer Controls */}
        <div className="flex items-center justify-center gap-4">
          <Button
            variant="outline"
            size="icon"
            className="w-12 h-12 rounded-full"
            onClick={pauseTimer}
            disabled={!timerState.isRunning}
            data-testid="button-pause-timer"
          >
            <Pause size={20} />
          </Button>
          
          <Button
            size="icon"
            className="w-16 h-16 rounded-full shadow-lg"
            onClick={handleStartStop}
            data-testid="button-start-stop-timer"
          >
            {timerState.isRunning ? (
              <Square size={24} />
            ) : timerState.isPaused ? (
              <Play size={24} />
            ) : (
              <Play size={24} />
            )}
          </Button>
          
          <Button
            variant="outline"
            size="icon"
            className="w-12 h-12 rounded-full"
            onClick={resetTimer}
            disabled={timerState.isRunning}
            data-testid="button-reset-timer"
          >
            <RotateCcw size={20} />
          </Button>
        </div>

        {/* Goal Setting */}
        <div className="p-4 bg-secondary rounded-lg">
          <div className="flex items-center gap-4 justify-center flex-wrap">
            <Label className="text-sm font-medium text-foreground">Set Goal:</Label>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                className="w-16 text-center"
                placeholder="2"
                min="0"
                max="24"
                value={goalHours}
                onChange={(e) => setGoalHours(parseInt(e.target.value) || 0)}
                data-testid="input-goal-hours"
              />
              <span className="text-sm text-muted-foreground">hours</span>
            </div>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                className="w-16 text-center"
                placeholder="30"
                min="0"
                max="59"
                value={goalMinutes}
                onChange={(e) => setGoalMinutes(parseInt(e.target.value) || 0)}
                data-testid="input-goal-minutes"
              />
              <span className="text-sm text-muted-foreground">minutes</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
