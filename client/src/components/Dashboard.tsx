import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useQuery } from "@tanstack/react-query";
import { Clock, Target, Play, Flame } from "lucide-react";
import { ActivityChart } from "./ActivityChart";
import { ACTIVITY_CONFIGS, formatTime } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";

export function Dashboard() {
  const { data: todayData, isLoading: todayLoading } = useQuery({
    queryKey: ["/api/analytics/today"],
  });

  const { data: weeklyData, isLoading: weeklyLoading } = useQuery({
    queryKey: ["/api/analytics/week"],
  });

  const { data: sessions, isLoading: sessionsLoading } = useQuery({
    queryKey: ["/api/sessions"],
  });

  const { data: goals, isLoading: goalsLoading } = useQuery({
    queryKey: ["/api/goals"],
  });

  if (todayLoading || weeklyLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const todayTotal = todayData?.totalTime || 0;
  const weeklyTotal = weeklyData?.totalTime || 0;
  const activeSessions = todayData?.sessionCount || 0;

  // Calculate weekly goal progress (assuming 40 hours per week goal)
  const weeklyGoal = 40 * 3600; // 40 hours in seconds
  const weeklyProgress = weeklyTotal > 0 ? Math.min((weeklyTotal / weeklyGoal) * 100, 100) : 0;

  // Calculate streak (mock for now)
  const streak = 12;

  return (
    <div className="space-y-8" data-testid="dashboard">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Today's Total</p>
                <p className="text-2xl font-bold text-foreground" data-testid="text-today-total">
                  {formatTime(todayTotal)}
                </p>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <Clock className="text-primary" size={24} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Weekly Goal</p>
                <p className="text-2xl font-bold text-foreground" data-testid="text-weekly-progress">
                  {Math.round(weeklyProgress)}%
                </p>
              </div>
              <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
                <Target className="text-accent" size={24} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Sessions</p>
                <p className="text-2xl font-bold text-foreground" data-testid="text-active-sessions">
                  {activeSessions}
                </p>
              </div>
              <div className="w-12 h-12 bg-orange-500/10 rounded-lg flex items-center justify-center">
                <Play className="text-orange-500" size={24} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Streak</p>
                <p className="text-2xl font-bold text-foreground" data-testid="text-streak">
                  {streak} days
                </p>
              </div>
              <div className="w-12 h-12 bg-yellow-500/10 rounded-lg flex items-center justify-center">
                <Flame className="text-yellow-500" size={24} />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Today's Progress */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Today's Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {todayData?.activitiesBreakdown ? 
                  Object.entries(todayData.activitiesBreakdown).map(([activity, duration]) => {
                    const config = ACTIVITY_CONFIGS[activity as keyof typeof ACTIVITY_CONFIGS];
                    if (!config) return null;
                    
                    // Assume 2 hour goal for each activity
                    const goalDuration = 2 * 3600; // 2 hours in seconds
                    const progress = Math.min((duration as number / goalDuration) * 100, 100);
                    
                    return (
                      <div key={activity} className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-8 h-8 rounded-lg flex items-center justify-center"
                            style={{ backgroundColor: config.bgColor }}
                          >
                            <i className={`${config.icon} text-sm`} style={{ color: config.color }} />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-foreground">{config.name}</p>
                            <p className="text-xs text-muted-foreground" data-testid={`text-${activity}-duration`}>
                              {formatTime(duration as number)}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <Progress 
                            value={progress} 
                            className="w-20 h-2"
                            data-testid={`progress-${activity}`}
                          />
                          <span className="text-xs text-muted-foreground">{Math.round(progress)}%</span>
                        </div>
                      </div>
                    );
                  }) : (
                    <div className="text-center text-muted-foreground py-8">
                      No activities recorded today
                    </div>
                  )
                }
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          {/* Recent Sessions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Recent Sessions
                <Button variant="ghost" size="sm" data-testid="button-view-all-history">
                  View All
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {sessionsLoading ? (
                  [...Array(3)].map((_, i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))
                ) : sessions?.slice(0, 3).map((session: any) => {
                  const config = ACTIVITY_CONFIGS[session.activity as keyof typeof ACTIVITY_CONFIGS];
                  if (!config) return null;
                  
                  return (
                    <div key={session.id} className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-10 h-10 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: config.bgColor }}
                        >
                          <i className={config.icon} style={{ color: config.color }} />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">{config.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(session.startTime).toLocaleTimeString([], { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-foreground" data-testid={`text-session-${session.id}-duration`}>
                          {formatTime(session.duration)}
                        </p>
                        <Badge variant={session.completed ? "default" : "secondary"} className="text-xs">
                          {session.completed ? "Completed" : "In Progress"}
                        </Badge>
                      </div>
                    </div>
                  );
                }) || (
                  <div className="text-center text-muted-foreground py-4">
                    No sessions yet
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Active Goals */}
          <Card>
            <CardHeader>
              <CardTitle>Active Goals</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {goalsLoading ? (
                  [...Array(2)].map((_, i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))
                ) : goals?.slice(0, 3).map((goal: any) => {
                  const config = ACTIVITY_CONFIGS[goal.activity as keyof typeof ACTIVITY_CONFIGS];
                  if (!config) return null;
                  
                  // Calculate progress based on today's data
                  const activityTime = todayData?.activitiesBreakdown?.[goal.activity] || 0;
                  const progress = goal.targetDuration > 0 ? 
                    Math.min((activityTime / goal.targetDuration) * 100, 100) : 0;
                  
                  return (
                    <div 
                      key={goal.id} 
                      className="p-4 rounded-lg border"
                      style={{ 
                        background: `linear-gradient(to right, ${config.color}10, ${config.color}05)`,
                        borderColor: `${config.color}20`
                      }}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-foreground" data-testid={`text-goal-${goal.id}-title`}>
                          {config.name} {formatTime(goal.targetDuration)} {goal.timeframe}
                        </span>
                        <span className="text-xs font-semibold" style={{ color: config.color }}>
                          {Math.round(progress)}%
                        </span>
                      </div>
                      <Progress 
                        value={progress} 
                        className="h-2"
                        data-testid={`progress-goal-${goal.id}`}
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatTime(Math.max(0, goal.targetDuration - activityTime))} remaining
                      </p>
                    </div>
                  );
                }) || (
                  <div className="text-center text-muted-foreground py-4">
                    No active goals
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Bottom Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ActivityChart />
        
        {/* Productivity Insights */}
        <Card>
          <CardHeader>
            <CardTitle>Productivity Insights</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-4 bg-accent/10 border border-accent/20 rounded-lg">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-accent/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Target className="text-accent" size={16} />
                  </div>
                  <div>
                    <h5 className="text-sm font-semibold text-foreground mb-1">Weekly Progress</h5>
                    <p className="text-xs text-muted-foreground">
                      You've completed {Math.round(weeklyProgress)}% of your weekly goal. Keep up the momentum!
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-primary/10 border border-primary/20 rounded-lg">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-primary/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Clock className="text-primary" size={16} />
                  </div>
                  <div>
                    <h5 className="text-sm font-semibold text-foreground mb-1">Daily Consistency</h5>
                    <p className="text-xs text-muted-foreground">
                      You're on a {streak}-day streak! Consistency is key to achieving your goals.
                    </p>
                  </div>
                </div>
              </div>

              {todayTotal > 0 && (
                <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-orange-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Play className="text-orange-500" size={16} />
                    </div>
                    <div>
                      <h5 className="text-sm font-semibold text-foreground mb-1">Today's Focus</h5>
                      <p className="text-xs text-muted-foreground">
                        You've been most productive with {
                          Object.entries(todayData?.activitiesBreakdown || {})
                            .sort(([,a], [,b]) => (b as number) - (a as number))[0]?.[0] || 'your activities'
                        } today.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
