import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, User, Truck, Droplets, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { getDriverPerformanceReport } from '../../../api';

const DriverReport = () => {
  const [driverData, setDriverData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // getDriverPerformanceReport already returns a normalized array
        const result = await getDriverPerformanceReport();
        setDriverData(Array.isArray(result) ? result : []);
        
      } catch (err) {
        console.error("Error fetching driver reports:", err);
        setError("Failed to load driver performance data.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Derived stats calculations - adding fallback to 0
  const totalDeliveries = driverData.reduce((sum, d) => sum + (Number(d.totalDeliveries ?? d.total_deliveries ?? d.deliveries) || 0), 0);
  const totalQuantity = driverData.reduce((sum, d) => sum + (Number(d.totalQuantity ?? d.total_quantity ?? d.totalDelivered ?? d.total_delivered) || 0), 0);

  const exportReport = () => {
    if (!driverData || driverData.length === 0) {
      toast.error('No data to export');
      return;
    }

    const headers = ['Driver', 'Total Deliveries', 'Total Quantity (L)', 'Tanks Served', 'Avg per Delivery (L)'];
    const rows = driverData.map((d) => {
      const name = d.name ?? d.driver_name ?? d.driverName ?? 'Unknown';
      const totalDel = Number(d.totalDeliveries ?? d.total_deliveries ?? d.deliveries ?? 0) || 0;
      const totalQty = Number(d.totalQuantity ?? d.total_quantity ?? d.totalDelivered ?? d.total_delivered ?? 0) || 0;
      const tanks = Array.isArray(d.tanksServed)
        ? d.tanksServed.join('; ')
        : Array.isArray(d.tanks_served)
        ? d.tanks_served.join('; ')
        : (d.tanks ?? '');
      const avg = totalDel > 0 ? Math.round(totalQty / totalDel) : 0;
      return [name, totalDel, totalQty, tanks, avg];
    });

    // Build CSV with proper escaping
    const escape = (v) => {
      if (v === null || v === undefined) return '';
      const s = String(v);
      return '"' + s.replace(/"/g, '""') + '"';
    };

    const csv = [headers.map(escape).join(','), ...rows.map(r => r.map(escape).join(','))].join('\n');

    // Add BOM for Excel compatibility
    const blob = new Blob(["\uFEFF", csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `driver_report_${new Date().toISOString().slice(0,10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast.success('Export started');
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-foreground font-medium">Loading report data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-center border-2 border-dashed border-destructive/20 rounded-xl bg-destructive/5">
        <p className="text-destructive font-medium">{error}</p>
        <Button variant="outline" className="mt-4" onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-heading font-bold text-foreground">Driver-wise Delivery Report</h1>
          <p className="text-muted-foreground">Performance summary of all drivers</p>
        </div>
        
        <Button variant="water" onClick={() => {
          exportReport();
        }}>
          <Download className="h-4 w-4 mr-2" />
          Export Report
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-0 shadow-md">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-blue-100">
                <User className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Active Drivers</p>
                <p className="text-2xl font-heading font-bold">{driverData.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-0 shadow-md">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-green-100">
                <Truck className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Deliveries</p>
                <p className="text-2xl font-heading font-bold">{totalDeliveries}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-0 shadow-md">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-cyan-100">
                <Droplets className="h-6 w-6 text-cyan-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Water Delivered</p>
                <p className="text-2xl font-heading font-bold">{(totalQuantity / 1000).toFixed(1)}K L</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Report Table */}
      <Card className="border-0 shadow-md">
        <CardHeader>
          <CardTitle className="text-lg">Driver Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Driver</TableHead>
                  <TableHead>Total Deliveries</TableHead>
                  <TableHead>Total Quantity</TableHead>
                  <TableHead>Tanks Served</TableHead>
                  <TableHead>Avg. per Delivery</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {driverData.length > 0 ? (
                  driverData.map((driver, index) => (
                    <TableRow key={driver.id || index}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="p-1.5 rounded-lg bg-primary/10">
                            <User className="h-4 w-4 text-primary" />
                          </div>
                          <span className="font-medium">{driver.name ?? driver.driver_name ?? driver.driverName ?? "Unknown Driver"}</span>
                        </div>
                      </TableCell>
                      {/* support multiple possible field names from API */}
                      <TableCell>{Number(driver.totalDeliveries ?? driver.total_deliveries ?? driver.deliveries ?? 0).toLocaleString()}</TableCell>
                      <TableCell>{Number(driver.totalQuantity ?? driver.total_quantity ?? driver.totalDelivered ?? driver.total_delivered ?? 0).toLocaleString()} L</TableCell>
                      <TableCell className="text-muted-foreground">
                        {Array.isArray(driver.tanksServed)
                          ? driver.tanksServed.join(', ')
                          : (Array.isArray(driver.tanks_served)
                            ? driver.tanks_served.join(', ')
                            : (typeof driver.tanksServed === 'number' || typeof driver.tanks_served === 'number')
                              ? String(driver.tanksServed ?? driver.tanks_served)
                              : (driver.tanks ?? 'N/A'))}
                      </TableCell>
                      <TableCell className="font-medium">
                        {Number(driver.avg_per_delivery ?? Math.round((Number(driver.totalQuantity ?? driver.total_quantity ?? 0) || 0) / (Number(driver.totalDeliveries ?? driver.total_deliveries ?? 0) || 1))).toLocaleString()} L
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-10 text-muted-foreground">
                      No driver data available.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DriverReport;