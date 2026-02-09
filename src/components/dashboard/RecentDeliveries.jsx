import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Truck, Clock, Droplets } from 'lucide-react';

const RecentDeliveries = ({ deliveries = [] }) => {
  return (
    <Card className="border-0 shadow-md">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-heading">
          Recent Deliveries
        </CardTitle>
        <a
          href="/deliveries"
          className="text-sm text-primary hover:underline"
        >
          View all
        </a>
      </CardHeader>

      <CardContent>
        <div className="space-y-4">
          {deliveries.map((delivery) => (
            <div
              key={delivery.id}
              className="flex items-center gap-4 p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors"
            >
              <div className="p-2 rounded-lg water-gradient">
                <Truck className="h-4 w-4 text-primary-foreground" />
              </div>

              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">
                  {delivery.tankNumber}
                </p>
                <p className="text-xs text-muted-foreground">
                  {delivery.driverName}
                </p>
              </div>

              <div className="text-right">
                <div className="flex items-center gap-1 text-sm font-medium">
                  <Droplets className="h-3.5 w-3.5 text-primary" />
                  {Number(delivery.quantity).toLocaleString()} L
                </div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  {delivery.time}
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default RecentDeliveries;
