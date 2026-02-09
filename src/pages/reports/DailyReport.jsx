import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, Download, FileText, Loader2 } from 'lucide-react';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { getDailyTankReport } from '../../../api';

const DailyReport = () => {
  const [date, setDate] = useState(new Date());
  const [dailyData, setDailyData] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch data from API
  const fetchReportData = async (selectedDate) => {
    setLoading(true);
    try {
      const data = await getDailyTankReport(selectedDate);
      setDailyData(data || []);
    } catch (error) {
      toast.error('Failed to load report data');
      setDailyData([]); // Clear data on error
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData(date);
  }, [date]);

  const totalDelivered = dailyData.reduce((sum, item) => sum + (item.totalDelivered || 0), 0);
  const totalDeliveries = dailyData.reduce((sum, item) => sum + (item.deliveries || 0), 0);

  const handleExport = () => {
    if (dailyData.length === 0) {
      toast.error("No data available to export");
      return;
    }

    const headers = ['Tank Number', 'Total Delivered (L)', 'No. of Deliveries', 'Drivers'];
    const rows = dailyData.map(item => [
      item.tankNumber,
      item.totalDelivered.toString(),
      item.deliveries.toString(),
      item.drivers.join('; ')
    ]);
    
    const csvContent = [
      `Daily Water Delivery Report - ${format(date, 'PPP')}`,
      '',
      `Total Deliveries: ${totalDeliveries}`,
      `Total Water Delivered: ${totalDelivered.toLocaleString()} L`,
      `Tanks Served: ${dailyData.length}`,
      '',
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `daily-report-${format(date, 'yyyy-MM-dd')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success('Report exported successfully!');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-heading font-bold text-foreground">Daily Water Delivery Report</h1>
          <p className="text-muted-foreground">
            Summary for {format(date, 'PPPP')}
          </p>
        </div>
        
        <div className="flex gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className={cn("justify-start text-left font-normal")}>
                <Calendar className="h-4 w-4 mr-2" />
                {format(date, 'PPP')}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <CalendarComponent
                mode="single"
                selected={date}
                onSelect={(newDate) => newDate && setDate(newDate)}
                initialFocus
                className={cn("p-3 pointer-events-auto")}
              />
            </PopoverContent>
          </Popover>
          <Button variant="water" onClick={handleExport} disabled={loading}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-0 shadow-md">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl water-gradient">
                <FileText className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Deliveries</p>
                <p className="text-2xl font-heading font-bold">{loading ? "..." : totalDeliveries}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-0 shadow-md">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-success">
                <FileText className="h-6 w-6 text-success-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Water Delivered</p>
                <p className="text-2xl font-heading font-bold">
                  {loading ? "..." : `${totalDelivered.toLocaleString()} L`}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-0 shadow-md">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-accent">
                <FileText className="h-6 w-6 text-accent-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Tanks Served</p>
                <p className="text-2xl font-heading font-bold">{loading ? "..." : dailyData.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Report Table */}
      <Card className="border-0 shadow-md">
        <CardHeader>
          <CardTitle className="text-lg">Delivery Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border overflow-hidden min-h-[200px] relative">
            {loading ? (
              <div className="absolute inset-0 flex items-center justify-center bg-white/50">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="bg-secondary/50">
                    <TableHead>Tank Number</TableHead>
                    <TableHead>Total Delivered</TableHead>
                    <TableHead>No. of Deliveries</TableHead>
                    <TableHead>Drivers</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dailyData.length > 0 ? (
                    dailyData.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.tankNumber}</TableCell>
                        <TableCell>{item.totalDelivered.toLocaleString()} L</TableCell>
                        <TableCell>{item.deliveries}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {item.drivers.join(', ')}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-10 text-muted-foreground">
                        No delivery data found for this date.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DailyReport;