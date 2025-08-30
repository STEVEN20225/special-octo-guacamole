export type ActivityType = 'coding' | 'reading' | 'sports' | 'studying' | 'learning';

export interface TimerState {
  isRunning: boolean;
  isPaused: boolean;
  elapsedTime: number;
  activity: ActivityType;
  goalTime?: number;
  sessionId?: string;
}

export interface ActivityConfig {
  name: string;
  icon: string;
  color: string;
  bgColor: string;
  defaultDuration: number; // in minutes
}

export const ACTIVITY_CONFIGS: Record<ActivityType, ActivityConfig> = {
  coding: {
    name: 'Coding',
    icon: 'fas fa-code',
    color: 'hsl(263 70% 60%)',
    bgColor: 'hsl(263 70% 96%)',
    defaultDuration: 120
  },
  reading: {
    name: 'Reading',
    icon: 'fas fa-book',
    color: 'hsl(33 84% 56%)',
    bgColor: 'hsl(33 84% 96%)',
    defaultDuration: 60
  },
  sports: {
    name: 'Exercise',
    icon: 'fas fa-dumbbell',
    color: 'hsl(0 84% 60%)',
    bgColor: 'hsl(0 84% 96%)',
    defaultDuration: 45
  },
  studying: {
    name: 'Studying',
    icon: 'fas fa-graduation-cap',
    color: 'hsl(214 84% 56%)',
    bgColor: 'hsl(214 84% 96%)',
    defaultDuration: 90
  },
  learning: {
    name: 'Learning',
    icon: 'fas fa-lightbulb',
    color: 'hsl(158 64% 52%)',
    bgColor: 'hsl(158 64% 96%)',
    defaultDuration: 60
  }
};

export function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m ${secs}s`;
}

export function formatTimerDisplay(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}
