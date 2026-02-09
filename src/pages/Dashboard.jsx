import React, { useEffect, useState } from 'react';
import {
  Container,
  Truck,
  Users,
  Droplets,
  AlertTriangle,
  BarChart3,
  TrendingUp,
} from 'lucide-react';

import StatCard from '@/components/dashboard/StatCard';
import TankLevelCard from '@/components/dashboard/TankLevelCard';
import TankLevelChart from '@/components/dashboard/TankLevelChart';
import RecentDeliveries from '@/components/dashboard/RecentDeliveries';
import { useAuth } from '@/contexts/AuthContext';
import { getDeliveriesByUser, getActiveTanks } from '../../api';
import DeliveryComparisonChart from '@/components/dashboard/DeliveryComparisonChart';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';

/* ---------------- DEMO DATA ---------------- */

const demoTanks = [
  {
    id: '1',
    tankNumber: 'Tank-001',
    capacity: 10000,
    currentLevel: 7500,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '2',
    tankNumber: 'Tank-002',
    capacity: 15000,
    currentLevel: 3000,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '3',
    tankNumber: 'Tank-003',
    capacity: 8000,
    currentLevel: 6800,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '4',
    tankNumber: 'Tank-004',
    capacity: 12000,
    currentLevel: 1200,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

const demoDeliveries = [
  {
    id: '1',
    tankNumber: 'Tank-001',
    quantity: 5000,
    driverName: 'John Doe',
    time: '10:30 AM',
  },
  {
    id: '2',
    tankNumber: 'Tank-002',
    quantity: 3500,
    driverName: 'Mike Smith',
    time: '09:15 AM',
  },
  {
    id: '3',
    tankNumber: 'Tank-003',
    quantity: 4200,
    driverName: 'James Wilson',
    time: '08:45 AM',
  },
  {
    id: '4',
    tankNumber: 'Tank-001',
    quantity: 2800,
    driverName: 'Robert Brown',
    time: 'Yesterday',
  },
];

/* ---------------- DASHBOARD ---------------- */

const Dashboard = () => {
  const [recentDeliveries, setRecentDeliveries] = useState([]);
  const [totalTanks, setTotalTanks] = useState(null);
  const [todaysDeliveriesCount, setTodaysDeliveriesCount] = useState(null);
  const [waterDelivered, setWaterDelivered] = useState(null);
  const [lowLevelThreshold, setLowLevelThreshold] = useState(20);
  const [lowAlertsEnabled, setLowAlertsEnabled] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    try {
      const cfg = JSON.parse(localStorage.getItem('app_settings') || '{}');
      if (cfg.lowLevel != null) setLowLevelThreshold(Number(cfg.lowLevel));
      if (cfg.lowAlertsEnabled != null) setLowAlertsEnabled(Boolean(cfg.lowAlertsEnabled));
    } catch (e) { /* ignore */ }
  }, []);

  const lowLevelTanks = demoTanks.filter(
    (tank) => ((tank.currentLevel / tank.capacity) * 100) <= (lowLevelThreshold ?? 20)
  );

  const [comparisonData, setComparisonData] = useState(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        if (!user || !user.id) return;
        const rows = await getDeliveriesByUser(user.id);
        // rows are normalized by api.js; map to RecentDeliveries shape
        const mapped = (Array.isArray(rows) ? rows : []).map(r => ({
          id: r.delivery_id ?? r.deliveryId ?? r.id,
          tankNumber: r.tank_name ?? r.tankName ?? r.tank_no ?? r.tank_no,
          quantity: r.quantity ?? r.qty ?? 0,
          driverName: r.driver_name ?? r.driverName ?? r.driver_name,
          time: r.delivery_time ?? r.deliveryTime ?? r.delivery_time
        }));

        // keep latest 4 deliveries
        if (mounted) setRecentDeliveries(mapped.slice(0, 4));

        // Fetch tanks count
        try {
          const tanks = await getActiveTanks(user.id);
          if (mounted) setTotalTanks(Array.isArray(tanks) ? tanks.length : 0);
        } catch (err) {
          console.error('Failed to load tanks', err);
          if (mounted && totalTanks === null) setTotalTanks(demoTanks.length);
        }

        // Build weekly vs today data
        try {
          const now = new Date();
          const startLastWeek = new Date(now);
          startLastWeek.setDate(now.getDate() - 7);
          const endLastWeek = new Date(now);
          endLastWeek.setDate(now.getDate() - 1);

          const dayLabels = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
          const lastWeekCounts = new Array(7).fill(0);
          const todayCounts = new Array(7).fill(0);

          (Array.isArray(rows) ? rows : []).forEach(r => {
            const dt = r.delivery_datetime ? new Date(r.delivery_datetime) : (r.delivery_date ? new Date(r.delivery_date) : null);
            if (!dt || isNaN(dt.getTime())) return;
            // get weekday index where 0 = Mon
            const jsDay = dt.getDay(); // 0=Sun,1=Mon...
            const idx = jsDay === 0 ? 6 : jsDay - 1;

            // last week window (previous 7 days not including today)
            if (dt >= startLastWeek && dt <= endLastWeek) {
              lastWeekCounts[idx]++;
            }

            // today
            if (dt.toDateString() === now.toDateString()) {
              todayCounts[idx]++;
            }
          });

          // Compute totals for today
          const totalToday = todayCounts.reduce((s, v) => s + v, 0);
          let totalWaterToday = 0;
          (Array.isArray(rows) ? rows : []).forEach(r => {
            const dt = r.delivery_datetime ? new Date(r.delivery_datetime) : (r.delivery_date ? new Date(r.delivery_date) : null);
            if (!dt || isNaN(dt.getTime())) return;
            if (dt.toDateString() === now.toDateString()) {
              totalWaterToday += Number(r.quantity ?? r.qty ?? 0) || 0;
            }
          });

          if (mounted) {
            setTodaysDeliveriesCount(totalToday);
            setWaterDelivered(totalWaterToday);
          }

          const chartData = dayLabels.map((label, idx) => ({
            day: label,
            lastWeek: lastWeekCounts[idx],
            today: todayCounts[idx]
          }));

          if (mounted) setComparisonData(chartData);
        } catch (err) {
          console.error('Failed to compute comparison data', err);
        }
      } catch (err) {
        console.error('Failed to load recent deliveries', err);
      }
    };
    load();
    return () => { mounted = false; };
  }, [user]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-heading font-bold text-foreground">
          Dashboard
        </h1>
        <p className="text-muted-foreground">
          Monitor your water tank system
        </p>
      </div>

     
          {lowAlertsEnabled && lowLevelTanks.length > 0 && (
            <Card className="border-0 shadow-md border-l-4 border-warning">
              <CardHeader className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="h-5 w-5 text-warning" />
                  <div>
                    <CardTitle className="text-sm">Low Water Alert</CardTitle>
                    <p className="text-xs text-muted-foreground">{lowLevelTanks.length} tank(s) below {lowLevelThreshold}%</p>
                  </div>
                </div>
                <a href="/tanks" className="text-sm text-primary hover:underline">Manage Tanks</a>
              </CardHeader>
              <CardContent>
                <div className="grid gap-2">
                  {lowLevelTanks.map(t => (
                    <div key={t.id} className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{t.tankNumber}</p>
                        <p className="text-sm text-muted-foreground">{Math.round((t.currentLevel / t.capacity) * 100)}% remaining</p>
                      </div>
                      <div className="text-sm font-medium text-warning">{Math.round((t.currentLevel / t.capacity) * 100)}%</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}


      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <StatCard
          title="Total Tanks"
          value={totalTanks ?? demoTanks.length}
          icon={Container}
          variant="primary"
        />
        <StatCard
          title="Today's Deliveries"
          value={todaysDeliveriesCount ?? 12}
          icon={Truck}
          trend={{ value: 8.5, isPositive: true }}
        />
      
        <StatCard
          title="Water Delivered"
          value={`${(waterDelivered ?? 45000).toLocaleString()} L`}
          icon={Droplets}
          trend={{ value: 12.3, isPositive: true }}
        />
      </div>

      {/* Tank Levels & Recent Deliveries */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card className="border-0 shadow-md">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg font-heading flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" />
                Tank Water Levels
              </CardTitle>
              <a
                href="/tanks"
                className="text-sm text-primary hover:underline"
              >
                Manage Tanks
              </a>
            </CardHeader>

            <CardContent>
              <Tabs defaultValue="chart" className="w-full">
                <TabsList className="mb-4">
                  <TabsTrigger value="chart">
                    Chart View
                  </TabsTrigger>
                  <TabsTrigger value="cards">
                    Card View
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="chart">
                  <TankLevelChart tanks={demoTanks} />
                </TabsContent>

                <TabsContent value="cards">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {demoTanks.map((tank) => (
                      <TankLevelCard
                        key={tank.id}
                        tank={tank}
                      />
                    ))}
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        <div>
          <RecentDeliveries deliveries={recentDeliveries.length ? recentDeliveries : demoDeliveries} />
        </div>
      </div>

      {/* Delivery Comparison */}
      <Card className="border-0 shadow-md">
        <CardHeader>
          <CardTitle className="text-lg font-heading flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Weekly vs Today's Deliveries
          </CardTitle>
        </CardHeader>
        <CardContent>
          <DeliveryComparisonChart data={comparisonData} />
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
