import React, { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

import {
  Settings as SettingsIcon,
  Bell,
  Database,
  ShieldX,
} from "lucide-react";
import { toast } from 'sonner';

const Settings = ({ user }) => {
  const [lowLevel, setLowLevel] = useState(20);
  const [criticalLevel, setCriticalLevel] = useState(10);
  const [autoStopLevel, setAutoStopLevel] = useState(95);

  const [lowAlertsEnabled, setLowAlertsEnabled] = useState(true);
  const [deliveryAlertsEnabled, setDeliveryAlertsEnabled] = useState(true);
  const [motorAlertsEnabled, setMotorAlertsEnabled] = useState(false);

  useEffect(() => {
    try {
      const cfg = JSON.parse(localStorage.getItem('app_settings') || '{}');
      if (cfg.lowLevel != null) setLowLevel(Number(cfg.lowLevel));
      if (cfg.criticalLevel != null) setCriticalLevel(Number(cfg.criticalLevel));
      if (cfg.autoStopLevel != null) setAutoStopLevel(Number(cfg.autoStopLevel));
      if (cfg.lowAlertsEnabled != null) setLowAlertsEnabled(Boolean(cfg.lowAlertsEnabled));
      if (cfg.deliveryAlertsEnabled != null) setDeliveryAlertsEnabled(Boolean(cfg.deliveryAlertsEnabled));
      if (cfg.motorAlertsEnabled != null) setMotorAlertsEnabled(Boolean(cfg.motorAlertsEnabled));
    } catch (e) {
      // ignore
    }
  }, []);

  const saveSettings = () => {
    const cfg = {
      lowLevel: Number(lowLevel) || 0,
      criticalLevel: Number(criticalLevel) || 0,
      autoStopLevel: Number(autoStopLevel) || 0,
      lowAlertsEnabled: Boolean(lowAlertsEnabled),
      deliveryAlertsEnabled: Boolean(deliveryAlertsEnabled),
      motorAlertsEnabled: Boolean(motorAlertsEnabled)
    };
    localStorage.setItem('app_settings', JSON.stringify(cfg));
    // reload page parts will pick this up; show toast
    try { toast.success('Settings saved'); } catch (e) { /* fallback */ }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-bold text-foreground">
          Settings
        </h1>
        <p className="text-muted-foreground">
          Manage system configuration
        </p>
      </div>

      <div className="grid gap-6">
        <Card className="border-0 shadow-md">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg water-gradient">
                <SettingsIcon className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <CardTitle>Water Level Limits</CardTitle>
                <CardDescription>
                  Configure tank level thresholds
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="lowLevel">
                  Low Level Alert (%)
                </Label>
                <Input id="lowLevel" type="number" value={lowLevel} onChange={e => setLowLevel(e.target.value)} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="criticalLevel">
                  Critical Level Alert (%)
                </Label>
                <Input
                  id="criticalLevel"
                  type="number"
                  value={criticalLevel}
                  onChange={e => setCriticalLevel(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="autoStopLevel">
                Auto-stop Motor at (%)
              </Label>
              <Input
                id="autoStopLevel"
                type="number"
                value={autoStopLevel}
                onChange={e => setAutoStopLevel(e.target.value)}
              />
            </div>

            <Button variant="water" onClick={saveSettings}>Save Changes</Button>
          </CardContent>
        </Card>

       
        <Card className="border-0 shadow-md">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-warning">
                <Bell className="h-5 w-5 text-warning-foreground" />
              </div>
              <div>
                <CardTitle>Notifications</CardTitle>
                <CardDescription>
                  Configure alert preferences
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Low Water Alerts</p>
                <p className="text-sm text-muted-foreground">
                  Get notified when water level is low
                </p>
              </div>
              <Switch checked={lowAlertsEnabled} onCheckedChange={(v) => setLowAlertsEnabled(Boolean(v))} />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">
                  Delivery Notifications
                </p>
                <p className="text-sm text-muted-foreground">
                  Get notified on new deliveries
                </p>
              </div>
              <Switch checked={deliveryAlertsEnabled} onCheckedChange={(v) => setDeliveryAlertsEnabled(Boolean(v))} />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">
                  Motor Status Alerts
                </p>
                <p className="text-sm text-muted-foreground">
                  Get notified on motor status changes
                </p>
              </div>
              <Switch checked={motorAlertsEnabled} onCheckedChange={(v) => setMotorAlertsEnabled(Boolean(v))} />
            </div>
          </CardContent>
        </Card>

        {/* System Information */}
        <Card className="border-0 shadow-md">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-accent">
                <Database className="h-5 w-5 text-accent-foreground" />
              </div>
              <div>
                <CardTitle>System Information</CardTitle>
                <CardDescription>
                  Current system status
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Version</p>
                <p className="font-medium">1.0.0</p>
              </div>

              <div>
                <p className="text-muted-foreground">Last Sync</p>
                <p className="font-medium">2 minutes ago</p>
              </div>

              <div>
                <p className="text-muted-foreground">
                  Connected Sensors
                </p>
                <p className="font-medium">4 of 4</p>
              </div>

              <div>
                <p className="text-muted-foreground">
                  Database Status
                </p>
                <p className="font-medium text-success">
                  Connected
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Settings;
