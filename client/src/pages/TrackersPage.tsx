import { ActivityChart } from "@/components/ActivityChart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useQuery } from "@tanstack/react-query";
import { ACTIVITY_CONFIGS, formatTime } from "@/lib/types";
import { BarChart3, Clock, TrendingUp } from "lucide-react";

export default function TrackersPage() {
  const { data: todayData, isLoading: todayLoading } = useQuery({
    queryKey: ["/api/analytics/today"],
  });

  const { data: weeklyData, isLoading: weeklyLoading } = useQuery({
    queryKey: ["/api/analytics/week"],
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-foreground" data-testid="text-page-title">Trackers</h2>
          <p className="text-muted-foreground">Monitor your productivity patterns and trends</p>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Today's Sessions</p>
                <p className="text-2xl font-bold text-foreground" data-testid="text-today-sessions">
                  {todayData?.sessionCount || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <BarChart3 className="text-primary" size={24} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Weekly Total</p>
                <p className="text-2xl font-bold text-foreground" data-testid="text-weekly-total">
                  {formatTime(weeklyData?.totalTime || 0)}
                </p>
              </div>
              <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
                <Clock className="text-accent" size={24} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Weekly Growth</p>
                <p className="text-2xl font-bold text-foreground text-green-600" data-testid="text-weekly-growth">
                  +23%
                </p>
              </div>
              <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center">
                <TrendingUp className="text-green-500" size={24} />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Activity Chart */}
        <ActivityChart />

        {/* Weekly Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Weekly Activity Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {weeklyData?.activitiesBreakdown ? 
                Object.entries(weeklyData.activitiesBreakdown).map(([activity, duration]) => {
                  const config = ACTIVITY_CONFIGS[activity as keyof typeof ACTIVITY_CONFIGS];
                  if (!config) return null;
                  
                  const weeklyTotal = weeklyData.totalTime || 1;
                  const percentage = Math.round((duration as number / weeklyTotal) * 100);
                  
                  return (
                    <div key={activity} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-6 h-6 rounded flex items-center justify-center"
                            style={{ backgroundColor: config.bgColor }}
                          >
                            <i className={`${config.icon} text-xs`} style={{ color: config.color }} />
                          </div>
                          <span className="text-sm font-medium">{config.name}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-sm font-semibold">{formatTime(duration as number)}</span>
                          <span className="text-xs text-muted-foreground ml-2">({percentage}%)</span>
                        </div>
                      </div>
                      <Progress 
                        value={percentage} 
                        className="h-2"
                        data-testid={`progress-weekly-${activity}`}
                      />
                    </div>
                  );
                }) : (
                  <div className="text-center text-muted-foreground py-8">
                    No data available for this week
                  </div>
                )
              }
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Daily Progress */}
      <Card>
        <CardHeader>
          <CardTitle>This Week's Daily Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {weeklyData?.dailyBreakdown ? 
              Object.entries(weeklyData.dailyBreakdown)
                .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
                .map(([date, duration]) => {
                  const dayName = new Date(date).toLocaleDateString('en', { weekday: 'short' });
                  const isToday = new Date(date).toDateString() === new Date().toDateString();
                  
                  // Assume 8 hours daily goal
                  const dailyGoal = 8 * 3600; // 8 hours in seconds
                  const progress = Math.min((duration as number / dailyGoal) * 100, 100);
                  
                  return (
                    <div key={date} className="flex items-center justify-between">
                      <span className={`text-sm w-12 ${isToday ? 'font-semibold text-primary' : 'text-muted-foreground'}`}>
                        {isToday ? 'Today' : dayName}
                      </span>
                      <div className="flex-1 mx-3">
                        <Progress 
                          value={progress} 
                          className="h-3"
                          data-testid={`progress-daily-${date}`}
                        />
                      </div>
                      <span className="text-sm font-medium text-foreground w-16 text-right">
                        {formatTime(duration as number)}
                      </span>
                    </div>
                  );
                }) : (
                  <div className="text-center text-muted-foreground py-8">
                    No daily data available
                  </div>
                )
            }
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
