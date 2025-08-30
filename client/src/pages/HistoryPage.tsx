import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2, Search, Filter } from "lucide-react";
import { ACTIVITY_CONFIGS, formatTime } from "@/lib/types";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function HistoryPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [activityFilter, setActivityFilter] = useState<string>("all");
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: sessions, isLoading } = useQuery({
    queryKey: ["/api/sessions"],
  });

  const deleteSessionMutation = useMutation({
    mutationFn: async (sessionId: string) => {
      await apiRequest("DELETE", `/api/sessions/${sessionId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sessions"] });
      toast({
        title: "Session Deleted",
        description: "Session has been removed from history",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete session",
        variant: "destructive",
      });
    }
  });

  const filteredSessions = sessions?.filter((session: any) => {
    const matchesSearch = session.activity.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (session.notes && session.notes.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesActivity = activityFilter === "all" || session.activity === activityFilter;
    return matchesSearch && matchesActivity;
  }) || [];

  const handleDeleteSession = (sessionId: string) => {
    if (confirm("Are you sure you want to delete this session?")) {
      deleteSessionMutation.mutate(sessionId);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-foreground" data-testid="text-page-title">History</h2>
          <p className="text-muted-foreground">Review your past sessions and track your progress</p>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter size={20} />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={16} />
                <Input
                  placeholder="Search sessions..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  data-testid="input-search-sessions"
                />
              </div>
            </div>
            <Select value={activityFilter} onValueChange={setActivityFilter}>
              <SelectTrigger className="w-full sm:w-48" data-testid="select-activity-filter">
                <SelectValue placeholder="Filter by activity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Activities</SelectItem>
                {Object.entries(ACTIVITY_CONFIGS).map(([key, config]) => (
                  <SelectItem key={key} value={key}>
                    {config.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Session History */}
      <Card>
        <CardHeader>
          <CardTitle>Session History ({filteredSessions.length} sessions)</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading sessions...</div>
          ) : filteredSessions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {searchTerm || activityFilter !== "all" ? "No sessions match your filters" : "No sessions found"}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredSessions.map((session: any) => {
                const config = ACTIVITY_CONFIGS[session.activity as keyof typeof ACTIVITY_CONFIGS];
                if (!config) return null;

                const startTime = new Date(session.startTime);
                const endTime = session.endTime ? new Date(session.endTime) : null;
                
                return (
                  <div 
                    key={session.id} 
                    className="flex items-center justify-between p-4 bg-secondary rounded-lg hover:bg-muted/50 transition-colors"
                    data-testid={`session-${session.id}`}
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div 
                        className="w-12 h-12 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: config.bgColor }}
                      >
                        <i className={config.icon} style={{ color: config.color }} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                          <h4 className="font-medium text-foreground">{config.name} Session</h4>
                          <Badge variant={session.completed ? "default" : "secondary"}>
                            {session.completed ? "Completed" : "In Progress"}
                          </Badge>
                          {session.goalDuration && (
                            <Badge variant="outline" className="text-xs">
                              Goal: {formatTime(session.goalDuration)}
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>
                            {startTime.toLocaleDateString()} at {startTime.toLocaleTimeString([], { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </span>
                          {endTime && (
                            <span>
                              - {endTime.toLocaleTimeString([], { 
                                hour: '2-digit', 
                                minute: '2-digit' 
                              })}
                            </span>
                          )}
                        </div>
                        {session.notes && (
                          <p className="text-sm text-muted-foreground mt-1 italic">
                            "{session.notes}"
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="text-lg font-semibold text-foreground" data-testid={`text-session-${session.id}-duration`}>
                          {formatTime(session.duration)}
                        </p>
                        {session.goalDuration && session.duration >= session.goalDuration && (
                          <p className="text-xs text-green-600 font-medium">Goal achieved!</p>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteSession(session.id)}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950"
                        data-testid={`button-delete-session-${session.id}`}
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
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
