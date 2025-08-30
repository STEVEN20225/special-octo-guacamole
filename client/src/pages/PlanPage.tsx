import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Target, Clock, Trash2 } from "lucide-react";
import { ACTIVITY_CONFIGS, formatTime } from "@/lib/types";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function PlanPage() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newGoal, setNewGoal] = useState({
    activity: "coding",
    targetHours: 2,
    targetMinutes: 0,
    timeframe: "daily"
  });

  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: goals, isLoading } = useQuery({
    queryKey: ["/api/goals"],
  });

  const { data: todayData } = useQuery({
    queryKey: ["/api/analytics/today"],
  });

  const { data: weeklyData } = useQuery({
    queryKey: ["/api/analytics/week"],
  });

  const createGoalMutation = useMutation({
    mutationFn: async (goalData: any) => {
      const response = await apiRequest("POST", "/api/goals", goalData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      setIsCreateDialogOpen(false);
      setNewGoal({
        activity: "coding",
        targetHours: 2,
        targetMinutes: 0,
        timeframe: "daily"
      });
      toast({
        title: "Goal Created",
        description: "Your new goal has been added successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create goal",
        variant: "destructive",
      });
    }
  });

  const deleteGoalMutation = useMutation({
    mutationFn: async (goalId: string) => {
      await apiRequest("DELETE", `/api/goals/${goalId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      toast({
        title: "Goal Deleted",
        description: "Goal has been removed",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete goal",
        variant: "destructive",
      });
    }
  });

  const handleCreateGoal = () => {
    const targetDuration = (newGoal.targetHours * 60 + newGoal.targetMinutes) * 60; // Convert to seconds
    
    createGoalMutation.mutate({
      activity: newGoal.activity,
      targetDuration,
      timeframe: newGoal.timeframe
    });
  };

  const handleDeleteGoal = (goalId: string) => {
    if (confirm("Are you sure you want to delete this goal?")) {
      deleteGoalMutation.mutate(goalId);
    }
  };

  const getGoalProgress = (goal: any) => {
    const activityTime = goal.timeframe === "daily" 
      ? todayData?.activitiesBreakdown?.[goal.activity] || 0
      : weeklyData?.activitiesBreakdown?.[goal.activity] || 0;
    
    return goal.targetDuration > 0 ? 
      Math.min((activityTime / goal.targetDuration) * 100, 100) : 0;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-foreground" data-testid="text-page-title">Plan+</h2>
          <p className="text-muted-foreground">Set and track your productivity goals</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-goal">
              <Plus size={16} className="mr-2" />
              New Goal
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Goal</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Activity Type</Label>
                <Select value={newGoal.activity} onValueChange={(value) => setNewGoal(prev => ({ ...prev, activity: value }))}>
                  <SelectTrigger data-testid="select-goal-activity">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(ACTIVITY_CONFIGS).map(([key, config]) => (
                      <SelectItem key={key} value={key}>
                        {config.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Hours</Label>
                  <Input
                    type="number"
                    min="0"
                    max="24"
                    value={newGoal.targetHours}
                    onChange={(e) => setNewGoal(prev => ({ ...prev, targetHours: parseInt(e.target.value) || 0 }))}
                    data-testid="input-goal-hours"
                  />
                </div>
                <div>
                  <Label>Minutes</Label>
                  <Input
                    type="number"
                    min="0"
                    max="59"
                    value={newGoal.targetMinutes}
                    onChange={(e) => setNewGoal(prev => ({ ...prev, targetMinutes: parseInt(e.target.value) || 0 }))}
                    data-testid="input-goal-minutes"
                  />
                </div>
              </div>

              <div>
                <Label>Time Frame</Label>
                <Select value={newGoal.timeframe} onValueChange={(value) => setNewGoal(prev => ({ ...prev, timeframe: value }))}>
                  <SelectTrigger data-testid="select-goal-timeframe">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-3 pt-4">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => setIsCreateDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button 
                  className="flex-1"
                  onClick={handleCreateGoal}
                  disabled={createGoalMutation.isPending}
                  data-testid="button-save-goal"
                >
                  Create Goal
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Goals Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Goals</p>
                <p className="text-2xl font-bold text-foreground" data-testid="text-active-goals-count">
                  {goals?.length || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <Target className="text-primary" size={24} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Goals Achieved Today</p>
                <p className="text-2xl font-bold text-foreground text-green-600" data-testid="text-goals-achieved-today">
                  {goals?.filter((goal: any) => getGoalProgress(goal) >= 100).length || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center">
                <Target className="text-green-500" size={24} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg. Completion Rate</p>
                <p className="text-2xl font-bold text-foreground" data-testid="text-avg-completion-rate">
                  {goals?.length ? Math.round(goals.reduce((sum: number, goal: any) => sum + getGoalProgress(goal), 0) / goals.length) : 0}%
                </p>
              </div>
              <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
                <Clock className="text-accent" size={24} />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Active Goals */}
      <Card>
        <CardHeader>
          <CardTitle>Active Goals</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading goals...</div>
          ) : !goals || goals.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Target className="mx-auto mb-4 text-muted-foreground/50" size={48} />
              <p>No goals set yet</p>
              <p className="text-sm">Create your first goal to start tracking progress</p>
            </div>
          ) : (
            <div className="space-y-4">
              {goals.map((goal: any) => {
                const config = ACTIVITY_CONFIGS[goal.activity as keyof typeof ACTIVITY_CONFIGS];
                if (!config) return null;

                const progress = getGoalProgress(goal);
                const activityTime = goal.timeframe === "daily" 
                  ? todayData?.activitiesBreakdown?.[goal.activity] || 0
                  : weeklyData?.activitiesBreakdown?.[goal.activity] || 0;
                
                const remainingTime = Math.max(0, goal.targetDuration - activityTime);
                const isCompleted = progress >= 100;

                return (
                  <div 
                    key={goal.id}
                    className="p-6 rounded-lg border"
                    style={{ 
                      background: `linear-gradient(to right, ${config.color}10, ${config.color}05)`,
                      borderColor: `${config.color}20`
                    }}
                    data-testid={`goal-${goal.id}`}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-4">
                        <div 
                          className="w-12 h-12 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: config.bgColor }}
                        >
                          <i className={config.icon} style={{ color: config.color }} />
                        </div>
                        <div>
                          <h3 className="font-semibold text-foreground" data-testid={`text-goal-${goal.id}-title`}>
                            {config.name} - {formatTime(goal.targetDuration)} {goal.timeframe}
                          </h3>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge 
                              variant={isCompleted ? "default" : "secondary"}
                              style={{ backgroundColor: isCompleted ? config.color : undefined }}
                            >
                              {Math.round(progress)}% Complete
                            </Badge>
                            <Badge variant="outline">
                              {goal.timeframe.charAt(0).toUpperCase() + goal.timeframe.slice(1)}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteGoal(goal.id)}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950"
                        data-testid={`button-delete-goal-${goal.id}`}
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Progress: {formatTime(activityTime)} / {formatTime(goal.targetDuration)}</span>
                        <span style={{ color: config.color }} className="font-medium">
                          {remainingTime > 0 ? `${formatTime(remainingTime)} remaining` : "Goal achieved!"}
                        </span>
                      </div>
                      <Progress 
                        value={progress} 
                        className="h-3"
                        data-testid={`progress-goal-${goal.id}`}
                      />
                    </div>

                    {isCompleted && (
                      <div className="mt-4 p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                        <p className="text-sm text-green-700 dark:text-green-400 font-medium">
                          🎉 Congratulations! You've achieved this goal!
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
