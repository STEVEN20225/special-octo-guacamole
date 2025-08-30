import { Timer } from "@/components/Timer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTimer } from "@/hooks/useTimer";
import { ACTIVITY_CONFIGS } from "@/lib/types";

export default function TimerPage() {
  const { startTimer } = useTimer();

  const quickStartActivities = [
    { activity: 'coding' as const, duration: 120 },
    { activity: 'reading' as const, duration: 60 },
    { activity: 'sports' as const, duration: 45 },
    { activity: 'studying' as const, duration: 90 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-foreground" data-testid="text-page-title">Timer</h2>
          <p className="text-muted-foreground">Focus on your activities with precision timing</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Timer */}
        <div className="lg:col-span-2">
          <Timer />
        </div>

        {/* Quick Actions */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Quick Start</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4">
                {quickStartActivities.map(({ activity, duration }) => {
                  const config = ACTIVITY_CONFIGS[activity];
                  
                  return (
                    <Button
                      key={activity}
                      variant="outline"
                      className="h-auto p-4 justify-start hover:shadow-md transition-all group"
                      style={{
                        backgroundColor: `${config.color}10`,
                        borderColor: `${config.color}20`
                      }}
                      onClick={() => startTimer(activity, duration)}
                      data-testid={`button-quick-start-${activity}`}
                    >
                      <div className="flex items-center gap-3 w-full">
                        <div 
                          className="w-10 h-10 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform"
                          style={{ backgroundColor: config.bgColor }}
                        >
                          <i className={config.icon} style={{ color: config.color }} />
                        </div>
                        <div className="text-left">
                          <p className="font-medium">{config.name}</p>
                          <p className="text-xs text-muted-foreground">{duration}m session</p>
                        </div>
                      </div>
                    </Button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Timer Tips</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm text-muted-foreground">
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2 flex-shrink-0" />
                  <p>Set realistic goals to maintain motivation</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2 flex-shrink-0" />
                  <p>Take short breaks between sessions</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2 flex-shrink-0" />
                  <p>Use the pause feature when interruptions occur</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2 flex-shrink-0" />
                  <p>Review your history to track patterns</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
