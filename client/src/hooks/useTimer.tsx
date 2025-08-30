import { useState, useRef, useCallback } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { ActivityType, TimerState } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";

export function useTimer() {
  const [timerState, setTimerState] = useState<TimerState>({
    isRunning: false,
    isPaused: false,
    elapsedTime: 0,
    activity: 'coding'
  });

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const createSessionMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/sessions", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sessions"] });
    }
  });

  const updateSessionMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await apiRequest("PATCH", `/api/sessions/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sessions"] });
    }
  });

  const startTimer = useCallback(async (activity: ActivityType, goalTime?: number) => {
    if (timerState.isRunning) return;

    try {
      // Create new session
      const sessionData = {
        activity,
        startTime: new Date(),
        duration: 0,
        goalDuration: goalTime ? goalTime * 60 : undefined,
        completed: false
      };

      const session = await createSessionMutation.mutateAsync(sessionData);

      setTimerState(prev => ({
        ...prev,
        isRunning: true,
        isPaused: false,
        activity,
        goalTime: goalTime ? goalTime * 60 : undefined,
        sessionId: session.id
      }));

      intervalRef.current = setInterval(() => {
        setTimerState(prev => ({
          ...prev,
          elapsedTime: prev.elapsedTime + 1
        }));
      }, 1000);

      toast({
        title: "Timer Started",
        description: `Started ${activity} session`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to start timer",
        variant: "destructive",
      });
    }
  }, [timerState.isRunning, createSessionMutation, toast]);

  const pauseTimer = useCallback(() => {
    if (!timerState.isRunning) return;

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    setTimerState(prev => ({
      ...prev,
      isRunning: false,
      isPaused: true
    }));

    toast({
      title: "Timer Paused",
      description: "Session paused",
    });
  }, [timerState.isRunning, toast]);

  const resumeTimer = useCallback(() => {
    if (!timerState.isPaused) return;

    intervalRef.current = setInterval(() => {
      setTimerState(prev => ({
        ...prev,
        elapsedTime: prev.elapsedTime + 1
      }));
    }, 1000);

    setTimerState(prev => ({
      ...prev,
      isRunning: true,
      isPaused: false
    }));

    toast({
      title: "Timer Resumed",
      description: "Session resumed",
    });
  }, [timerState.isPaused, toast]);

  const stopTimer = useCallback(async () => {
    if (!timerState.isRunning && !timerState.isPaused) return;

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    try {
      // Update session with final data
      if (timerState.sessionId) {
        await updateSessionMutation.mutateAsync({
          id: timerState.sessionId,
          data: {
            endTime: new Date(),
            duration: timerState.elapsedTime,
            completed: true
          }
        });
      }

      const wasCompleted = timerState.goalTime ? 
        timerState.elapsedTime >= timerState.goalTime : 
        timerState.elapsedTime > 0;

      setTimerState({
        isRunning: false,
        isPaused: false,
        elapsedTime: 0,
        activity: timerState.activity
      });

      toast({
        title: wasCompleted ? "Session Completed!" : "Session Stopped",
        description: `${timerState.activity} session saved`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save session",
        variant: "destructive",
      });
    }
  }, [timerState, updateSessionMutation, toast]);

  const resetTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    setTimerState(prev => ({
      isRunning: false,
      isPaused: false,
      elapsedTime: 0,
      activity: prev.activity
    }));

    toast({
      title: "Timer Reset",
      description: "Timer has been reset",
    });
  }, [toast]);

  const setActivity = useCallback((activity: ActivityType) => {
    if (timerState.isRunning) return; // Don't allow changing activity while running

    setTimerState(prev => ({
      ...prev,
      activity
    }));
  }, [timerState.isRunning]);

  return {
    timerState,
    startTimer,
    pauseTimer,
    resumeTimer,
    stopTimer,
    resetTimer,
    setActivity
  };
}
