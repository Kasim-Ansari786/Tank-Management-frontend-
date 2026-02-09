import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, Container } from 'lucide-react';

const tankUsageData = [
  { tankNumber: 'Tank-001', capacity: 10000, currentLevel: 7500, totalReceived: 45000, totalUsed: 37500 },
  { tankNumber: 'Tank-002', capacity: 15000, currentLevel: 3000, totalReceived: 38000, totalUsed: 35000 },
  { tankNumber: 'Tank-003', capacity: 8000, currentLevel: 6800, totalReceived: 28000, totalUsed: 21200 },
  { tankNumber: 'Tank-004', capacity: 12000, currentLevel: 1200, totalReceived: 32000, totalUsed: 30800 },
];

const TankUsageReport  = () => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-heading font-bold text-foreground">Tank-wise Usage Report</h1>
          <p className="text-muted-foreground">Detailed water usage by each tank</p>
        </div>
        
        <Button variant="water">
          <Download className="h-4 w-4 mr-2" />
          Export Report
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {tankUsageData.map((tank) => {
          const levelPercentage = Math.round((tank.currentLevel / tank.capacity) * 100);
          const usagePercentage = Math.round((tank.totalUsed / tank.totalReceived) * 100);
          
          return (
            <Card key={tank.tankNumber} className="border-0 shadow-md">
              <CardHeader className="flex flex-row items-center gap-4 pb-2">
                <div className="p-3 rounded-xl water-gradient">
                  <Container className="h-6 w-6 text-primary-foreground" />
                </div>
                <div>
                  <CardTitle className="text-lg">{tank.tankNumber}</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Capacity: {tank.capacity.toLocaleString()} L
                  </p>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Current Level */}
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">Current Level</span>
                    <span className="font-medium">{levelPercentage}%</span>
                  </div>
                  <div className="h-3 rounded-full bg-secondary overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        levelPercentage <= 20 ? 'bg-destructive' :
                        levelPercentage <= 50 ? 'bg-warning' : 'bg-success'
                      }`}
                      style={{ width: `${levelPercentage}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {tank.currentLevel.toLocaleString()} L of {tank.capacity.toLocaleString()} L
                  </p>
                </div>

                {/* Statistics */}
                <div className="grid grid-cols-2 gap-4 pt-2 border-t">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Received</p>
                    <p className="text-lg font-bold">{tank.totalReceived.toLocaleString()} L</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Used</p>
                    <p className="text-lg font-bold">{tank.totalUsed.toLocaleString()} L</p>
                  </div>
                </div>

                {/* Usage Rate */}
                <div className="p-3 rounded-lg bg-secondary/50">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Usage Rate</span>
                    <span className="text-sm font-medium text-primary">{usagePercentage}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default TankUsageReport;
