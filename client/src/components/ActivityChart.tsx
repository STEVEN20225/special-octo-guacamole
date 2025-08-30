import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { ACTIVITY_CONFIGS, formatTime } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";

export function ActivityChart() {
  const { data: weeklyData, isLoading } = useQuery({
    queryKey: ["/api/analytics/week"],
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Activity Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-48 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!weeklyData?.activitiesBreakdown) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Activity Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-48 flex items-center justify-center text-muted-foreground">
            No data available
          </div>
        </CardContent>
      </Card>
    );
  }

  const chartData = Object.entries(weeklyData.activitiesBreakdown).map(([activity, duration]) => ({
    name: ACTIVITY_CONFIGS[activity as keyof typeof ACTIVITY_CONFIGS]?.name || activity,
    value: duration as number,
    color: ACTIVITY_CONFIGS[activity as keyof typeof ACTIVITY_CONFIGS]?.color || '#8884d8',
    activity
  }));

  const total = chartData.reduce((sum, item) => sum + item.value, 0);

  return (
    <Card data-testid="activity-chart">
      <CardHeader>
        <CardTitle>Activity Distribution</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={40}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value: any) => [formatTime(value), 'Duration']}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        
        <div className="grid grid-cols-2 gap-3 mt-4">
          {chartData.map((item) => {
            const percentage = total > 0 ? Math.round((item.value / total) * 100) : 0;
            return (
              <div key={item.activity} className="flex items-center gap-2">
                <div 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-sm text-foreground" data-testid={`text-activity-${item.activity}-percentage`}>
                  {item.name} ({percentage}%)
                </span>
              </div>
            );
          })}
        </div>
        
        {total > 0 && (
          <div className="text-center mt-4 text-sm text-muted-foreground">
            Total: {formatTime(total)}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
