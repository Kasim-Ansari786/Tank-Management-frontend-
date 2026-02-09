import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

const TankLevelCard = ({ tank }) => {
  const percentage = Math.round(
    (tank.currentLevel / tank.capacity) * 100
  );

  const getLevelColor = (percent) => {
    if (percent <= 20) return 'bg-destructive';
    if (percent <= 50) return 'bg-warning';
    return 'bg-success';
  };

  const getLevelBg = (percent) => {
    if (percent <= 20) return 'bg-destructive/10';
    if (percent <= 50) return 'bg-warning/10';
    return 'bg-success/10';
  };

  return (
    <Card className="border-0 shadow-md hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-medium">
            {tank.tankNumber}
          </CardTitle>

          <span
            className={cn(
              'px-2 py-1 rounded-full text-xs font-medium',
              getLevelBg(percentage),
              percentage <= 20
                ? 'text-destructive'
                : percentage <= 50
                ? 'text-warning'
                : 'text-success'
            )}
          >
            {percentage}%
          </span>
        </div>
      </CardHeader>

      <CardContent>
        {/* Tank visualization */}
        <div className="relative h-32 bg-secondary rounded-lg overflow-hidden border-2 border-border">
          <div
            className={cn(
              'absolute bottom-0 left-0 right-0 transition-all duration-500',
              getLevelColor(percentage)
            )}
            style={{ height: `${percentage}%` }}
          >
            {/* Wave effect */}
            <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-b from-primary-foreground/20 to-transparent" />
          </div>

          {/* Level markers */}
          <div className="absolute inset-0 flex flex-col justify-between py-2 px-3 text-xs text-muted-foreground">
            <span>100%</span>
            <span>50%</span>
            <span>0%</span>
          </div>
        </div>

        <div className="mt-4 space-y-1">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Current</span>
            <span className="font-medium">
              {Number(tank.currentLevel).toLocaleString()} L
            </span>
          </div>

          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Capacity</span>
            <span className="font-medium">
              {Number(tank.capacity).toLocaleString()} L
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default TankLevelCard;
