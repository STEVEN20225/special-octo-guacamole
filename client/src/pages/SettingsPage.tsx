import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useTheme } from "@/components/ThemeProvider";
import { Moon, Sun, Download, Trash2, Bell } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();

  const handleExportData = () => {
    toast({
      title: "Export Started",
      description: "Your data export will be ready shortly",
    });
  };

  const handleClearData = () => {
    if (confirm("Are you sure you want to clear all data? This action cannot be undone.")) {
      toast({
        title: "Data Cleared",
        description: "All session data has been removed",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-foreground" data-testid="text-page-title">Settings</h2>
          <p className="text-muted-foreground">Customize your SmartTimer experience</p>
        </div>
      </div>

      {/* Appearance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {theme === "dark" ? <Moon size={20} /> : <Sun size={20} />}
            Appearance
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-base font-medium">Dark Mode</Label>
              <p className="text-sm text-muted-foreground">
                Toggle between light and dark themes
              </p>
            </div>
            <Switch
              checked={theme === "dark"}
              onCheckedChange={toggleTheme}
              data-testid="switch-theme-toggle"
            />
          </div>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell size={20} />
            Notifications
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-base font-medium">Session Reminders</Label>
              <p className="text-sm text-muted-foreground">
                Get notified when it's time to start a session
              </p>
            </div>
            <Switch data-testid="switch-session-reminders" />
          </div>
          
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-base font-medium">Goal Notifications</Label>
              <p className="text-sm text-muted-foreground">
                Receive alerts when you achieve your goals
              </p>
            </div>
            <Switch defaultChecked data-testid="switch-goal-notifications" />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-base font-medium">Break Reminders</Label>
              <p className="text-sm text-muted-foreground">
                Get reminded to take breaks during long sessions
              </p>
            </div>
            <Switch defaultChecked data-testid="switch-break-reminders" />
          </div>
        </CardContent>
      </Card>

      {/* Data Management */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download size={20} />
            Data Management
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-secondary rounded-lg">
            <div className="space-y-0.5">
              <Label className="text-base font-medium">Export Data</Label>
              <p className="text-sm text-muted-foreground">
                Download all your session data and analytics
              </p>
            </div>
            <Button 
              variant="outline" 
              onClick={handleExportData}
              data-testid="button-export-data"
            >
              <Download size={16} className="mr-2" />
              Export
            </Button>
          </div>

          <div className="flex items-center justify-between p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
            <div className="space-y-0.5">
              <Label className="text-base font-medium text-destructive">Clear All Data</Label>
              <p className="text-sm text-muted-foreground">
                Permanently delete all sessions and settings
              </p>
            </div>
            <Button 
              variant="destructive" 
              onClick={handleClearData}
              data-testid="button-clear-data"
            >
              <Trash2 size={16} className="mr-2" />
              Clear
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Timer Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Timer Preferences</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-base font-medium">Auto-pause on idle</Label>
              <p className="text-sm text-muted-foreground">
                Automatically pause timer when no activity is detected
              </p>
            </div>
            <Switch data-testid="switch-auto-pause" />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-base font-medium">Sound notifications</Label>
              <p className="text-sm text-muted-foreground">
                Play sounds when timer starts, stops, or reaches goals
              </p>
            </div>
            <Switch defaultChecked data-testid="switch-sound-notifications" />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-base font-medium">Show seconds</Label>
              <p className="text-sm text-muted-foreground">
                Display seconds in the timer interface
              </p>
            </div>
            <Switch defaultChecked data-testid="switch-show-seconds" />
          </div>
        </CardContent>
      </Card>

      {/* About */}
      <Card>
        <CardHeader>
          <CardTitle>About Estif SmartTimer</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 text-sm text-muted-foreground">
            <div className="flex justify-between">
              <span>Version:</span>
              <span className="font-medium">1.0.0</span>
            </div>
            <div className="flex justify-between">
              <span>Build:</span>
              <span className="font-medium">2024.03.15</span>
            </div>
            <div className="flex justify-between">
              <span>Total Sessions:</span>
              <span className="font-medium">127</span>
            </div>
            <div className="flex justify-between">
              <span>Total Time Tracked:</span>
              <span className="font-medium">342h 15m</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
