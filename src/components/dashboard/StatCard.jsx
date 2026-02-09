import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

const StatCard = ({
  title,
  value,
  icon: Icon,
  trend,
  variant = 'default',
}) => {
  const variantStyles = {
    default: 'bg-card',
    primary: 'water-gradient text-primary-foreground',
    success: 'bg-success text-success-foreground',
    warning: 'bg-warning text-warning-foreground',
  };

  const iconStyles = {
    default: 'bg-primary/10 text-primary',
    primary: 'bg-primary-foreground/20 text-primary-foreground',
    success: 'bg-success-foreground/20 text-success-foreground',
    warning: 'bg-warning-foreground/20 text-warning-foreground',
  };

  return (
    <Card
      className={cn(
        'border-0 shadow-md overflow-hidden',
        variantStyles[variant]
      )}
    >
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p
              className={cn(
                'text-sm font-medium mb-1',
                variant === 'default'
                  ? 'text-muted-foreground'
                  : 'opacity-80'
              )}
            >
              {title}
            </p>

            <p className="text-3xl font-heading font-bold">
              {value}
            </p>

            {trend && (
              <p
                className={cn(
                  'text-sm mt-2 flex items-center gap-1',
                  trend.isPositive
                    ? 'text-success'
                    : 'text-destructive',
                  variant !== 'default' && 'opacity-90'
                )}
              >
                {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
                <span className="opacity-70">vs last week</span>
              </p>
            )}
          </div>

          <div className={cn('p-3 rounded-xl', iconStyles[variant])}>
            <Icon className="h-6 w-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default StatCard;
