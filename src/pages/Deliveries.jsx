import React, { useState, useEffect, useMemo } from "react";
import {
  Plus,
  Search,
  Calendar,
  Truck,
  Container,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";

// Import API functions
import {
  getDeliveriesByUser,
  createDelivery,
  updateDelivery,
  deactivateDelivery,
  getUserIdFromToken,
  getActiveTanks,
  getActiveTankers,
  getDrivers,
  getReceivers,
  createDriver,
  createReceiver,
} from "../../api";

const ITEMS_PER_PAGE = 10;

const Deliveries = () => {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // Dropdown Data
  const [availableTanks, setAvailableTanks] = useState([]);
  const [availableTankers, setAvailableTankers] = useState([]);
  const [availableDrivers, setAvailableDrivers] = useState([]);
  const [availableReceivers, setAvailableReceivers] = useState([]);

  // Dialog States
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editDelivery, setEditDelivery] = useState(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const [newDelivery, setNewDelivery] = useState({
    tank_id: "",
    tanker_id: "",
    driver_id: "",
    driver_name: "",
    receiver_id: "",
    receiver_name: "",
    gate_no: "",
    building_wing: "",
    quantity: "",
    tanker_vehicle_no: "",
  });

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      const userId = getUserIdFromToken();
      if (!userId) {
        toast.error("User session not found");
        return;
      }

      const [deliveryData, tankData, tankerData, driverData, receiverData] =
        await Promise.all([
          getDeliveriesByUser(userId),
          getActiveTanks(userId),
          getActiveTankers(userId),
          getDrivers(userId),
          getReceivers(userId),
        ]);

      setDeliveries(deliveryData || []);
      setAvailableTanks(tankData || []);
      setAvailableTankers(tankerData || []);
      setAvailableDrivers(driverData || []);
      setAvailableReceivers(receiverData || []);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  // --- CRUD Operations ---

  const handleAddDelivery = async () => {
    try {
      const userId = getUserIdFromToken();
      // Ensure driver_id/receiver_id present — backend requires non-null ids
      let driverId = newDelivery.driver_id || null;
      if (!driverId && newDelivery.driver_name) {
        const match = availableDrivers.find(
          (d) =>
            (d.name || d.driver_name || "").toLowerCase() ===
            newDelivery.driver_name.trim().toLowerCase(),
        );
        if (match) driverId = match.id ?? match.driver_id ?? null;
        else {
          // create driver record and use its id
          try {
            const created = await createDriver({
              name: newDelivery.driver_name,
              user_id: userId,
            });
            // created may be { success:true, data: driver }
            const drv = created?.data ?? created;
            driverId = drv?.driver_id ?? drv?.id ?? drv?._id ?? null;
          } catch (e) {
            console.warn("Failed to create driver automatically", e);
            driverId = null;
          }
        }
      }

      let receiverId = newDelivery.receiver_id || null;
      if (!receiverId && newDelivery.receiver_name) {
        const matchR = availableReceivers.find(
          (r) =>
            (r.receiver_name || r.name || "").toLowerCase() ===
            newDelivery.receiver_name.trim().toLowerCase(),
        );
        if (matchR) receiverId = matchR.receiver_id ?? matchR.id ?? null;
        else {
          try {
            const createdR = await createReceiver({
              receiver_name: newDelivery.receiver_name,
              user_id: userId,
            });
            const rec = createdR?.data ?? createdR;
            receiverId = rec?.receiver_id ?? rec?.id ?? null;
          } catch (e) {
            console.warn("Failed to create receiver automatically", e);
            receiverId = null;
          }
        }
      }
      const selectedTank = availableTanks.find(
        (t) =>
          (t.tank_id || t.id)?.toString() === newDelivery.tank_id?.toString(),
      );
      const selectedTanker = availableTankers.find(
        (t) =>
          (t.tanker_id || t.id)?.toString() ===
          newDelivery.tanker_id?.toString(),
      );

      const payload = {
        user_id: userId,
        delivery_datetime: new Date().toISOString(),
        tank_no: selectedTank?.tank_name || selectedTank?.tank_no || "",
        tanker_no:
          selectedTanker?.tanker_name || selectedTanker?.tanker_no || "",
        driver_name: newDelivery.driver_name,
        receiver_name: newDelivery.receiver_name,
        gate_no: newDelivery.gate_no,
        building_wing: newDelivery.building_wing,
        quantity: parseInt(newDelivery.quantity) || 0,
        tank_id: newDelivery.tank_id || null,
        tanker_id: newDelivery.tanker_id || null,
        driver_id: driverId,
        receiver_id: receiverId,
        tanker_vehicle_no: newDelivery.tanker_vehicle_no || null,
      };

      console.log("[Deliveries] creating payload:", payload);

      await createDelivery(payload);
      toast.success("Delivery recorded successfully");
      setIsAddDialogOpen(false);
      setNewDelivery({
        tank_id: "",
        tanker_id: "",
        driver_id: "",
        driver_name: "",
        receiver_id: "",
        receiver_name: "",
        gate_no: "",
        building_wing: "",
        quantity: "",
        tanker_vehicle_no: "",
      });
      loadInitialData();
    } catch (error) {
      toast.error("Failed to add delivery");
    }
  };

  const handleUpdateDelivery = async () => {
    try {
      const selectedTank = availableTanks.find(
        (t) =>
          (t.tank_id || t.id)?.toString() === editDelivery.tank_id?.toString(),
      );
      const selectedTanker = availableTankers.find(
        (t) =>
          (t.tanker_id || t.id)?.toString() ===
          editDelivery.tanker_id?.toString(),
      );

      const payload = {
        delivery_datetime:
          editDelivery.delivery_date + "T" + editDelivery.delivery_time,
        tank_no:
          selectedTank?.tank_name ||
          selectedTank?.tank_no ||
          editDelivery.tank_name,
        tanker_no:
          selectedTanker?.tanker_name ||
          selectedTanker?.tanker_no ||
          editDelivery.tanker_name,
        tanker_vehicle_no: editDelivery.tanker_vehicle_no || null,
        driver_name: editDelivery.driver_name,
        receiver_name: editDelivery.receiver_name,
        gate_no: editDelivery.gate_no,
        building_wing: editDelivery.building_wing,
        quantity: parseInt(editDelivery.quantity) || 0,
        tank_id: editDelivery.tank_id || null,
        tanker_id: editDelivery.tanker_id || null,
        driver_id: editDelivery.driver_id || null,
        receiver_id: editDelivery.receiver_id || null,
      };

      await updateDelivery(editDelivery.delivery_id, payload);
      toast.success("Delivery updated");
      setIsEditDialogOpen(false);
      setEditDelivery(null);
      loadInitialData();
    } catch (error) {
      toast.error("Update failed");
    }
  };

  const confirmDelete = async () => {
    try {
      await deactivateDelivery(selectedId);
      toast.success("Record deleted successfully");
      setIsDeleteDialogOpen(false);
      loadInitialData();
    } catch (error) {
      toast.error("Delete failed");
    }
  };

  // --- Pagination & Filtering ---

  const filteredDeliveries = useMemo(() => {
    return deliveries.filter(
      (d) =>
        (d.tank_name || "").toLowerCase().includes(search.toLowerCase()) ||
        (d.driver_name || "").toLowerCase().includes(search.toLowerCase()) ||
        (d.gate_no || "").toLowerCase().includes(search.toLowerCase()),
    );
  }, [deliveries, search]);

  const totalPages = Math.ceil(filteredDeliveries.length / ITEMS_PER_PAGE);
  const paginatedDeliveries = filteredDeliveries.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="animate-spin h-8 w-8 text-primary" />
      </div>
    );
  }

  const formatTime = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-heading font-bold text-foreground">
            Water Deliveries
          </h1>
          <p className="text-muted-foreground">
            Track and manage water delivery records
          </p>
        </div>

        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="water">
              <Plus className="h-4 w-4 mr-2" />
              Add Delivery
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg overflow-y-auto max-h-[90vh]">
            <DialogHeader>
              <DialogTitle>Record New Delivery</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Select Tank</Label>
                  <Select
                    value={newDelivery.tank_id}
                    onValueChange={(v) =>
                      setNewDelivery({ ...newDelivery, tank_id: v })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choose Tank" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableTanks.map((t) => (
                        <SelectItem
                          key={t.tank_id || t.id}
                          value={(t.tank_id || t.id)?.toString()}
                        >
                          {t.tank_name || t.tank_no || "Unnamed Tank"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Select Water Supplier/Vendor</Label>
                  <Select
                    value={newDelivery.tanker_id}
                    onValueChange={(v) =>
                      setNewDelivery({ ...newDelivery, tanker_id: v })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choose Tanker" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableTankers.map((t) => (
                        <SelectItem
                          key={t.tanker_id || t.tankerid || t.id}
                          value={(
                            t.tanker_id ||
                            t.tankerid ||
                            t.id
                          )?.toString()}
                        >
                          {t.tanker_name ||
                            t.ownername ||
                            t.name ||
                            t.tankerid ||
                            "Unnamed Tanker"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Driver</Label>
                  {/* <Select value={newDelivery.driver_id?.toString() || ''} onValueChange={(v) => {
                    const sel = availableDrivers.find(d => (d.id ?? d.driver_id)?.toString() === v);
                    setNewDelivery({...newDelivery, driver_id: v, driver_name: sel?.name || ''});
                  }}>
                    <SelectTrigger><SelectValue placeholder="Choose Driver" /></SelectTrigger>
                    <SelectContent>
                      {availableDrivers.map(d => (
                        <SelectItem key={d.id ?? d.driver_id} value={(d.id ?? d.driver_id)?.toString()}>{d.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select> */}
                  <Input
                    placeholder="enter driver name"
                    value={newDelivery.driver_name}
                    onChange={(e) =>
                      setNewDelivery({
                        ...newDelivery,
                        driver_name: e.target.value,
                        driver_id: "",
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Receiver</Label>
                  {/* <Select value={newDelivery.receiver_id?.toString() || ''} onValueChange={(v) => {
                    const sel = availableReceivers.find(r => (r.receiver_id ?? r.id)?.toString() === v);
                    setNewDelivery({...newDelivery, receiver_id: v, receiver_name: sel?.receiver_name || sel?.name || ''});
                  }}>
                    <SelectTrigger><SelectValue placeholder="Choose Receiver" /></SelectTrigger>
                    <SelectContent>
                      {availableReceivers.map(r => (
                        <SelectItem key={r.receiver_id ?? r.id} value={(r.receiver_id ?? r.id)?.toString()}>{r.receiver_name ?? r.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select> */}
                  <Input
                    placeholder="Enter receiver name"
                    value={newDelivery.receiver_name}
                    onChange={(e) =>
                      setNewDelivery({
                        ...newDelivery,
                        receiver_name: e.target.value,
                        receiver_id: "",
                      })
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="tanker_vehicle_no">Tanker Vehicle Number</Label>
                <Input
                  id="tanker_vehicle_no"
                  type="text"
                  placeholder="e.g. MH-04-AB-1234"
                  value={newDelivery.tanker_vehicle_no}
                  onChange={(e) =>
                    setNewDelivery({
                      ...newDelivery,
                      tanker_vehicle_no: e.target.value,
                    })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label>Quantity (Liters)</Label>
                <Input
                  type="number"
                  placeholder="Enter quantity in liters"
                  value={newDelivery.quantity}
                  onChange={(e) =>
                    setNewDelivery({ ...newDelivery, quantity: e.target.value })
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Gate No</Label>
                  <Input
                    placeholder="Enter gate number"
                    value={newDelivery.gate_no}
                    onChange={(e) =>
                      setNewDelivery({
                        ...newDelivery,
                        gate_no: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Building/Wing</Label>
                  <Input
                    placeholder="Enter building/wing"
                    value={newDelivery.building_wing}
                    onChange={(e) =>
                      setNewDelivery({
                        ...newDelivery,
                        building_wing: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="water"
                onClick={handleAddDelivery}
                disabled={!newDelivery.tank_id || !newDelivery.quantity}
              >
                Record Delivery
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-0 shadow-md">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search records..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-secondary/50">
                  <TableHead className="w-[80px]">Sr/No</TableHead>
                  <TableHead>Date & Time</TableHead>
                  <TableHead>Tank</TableHead>
                  <TableHead>Vendor Name</TableHead>
                  <TableHead>Tanker Vehicle No.</TableHead>
                  <TableHead>Driver</TableHead>
                  <TableHead>Receiver</TableHead>
                  <TableHead>Gate</TableHead>
                  <TableHead>Wing</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedDeliveries.map((delivery, index) => (
                  <TableRow key={delivery.delivery_id}>
                    <TableCell className="font-medium text-muted-foreground">
                      {(currentPage - 1) * ITEMS_PER_PAGE + index + 1}
                    </TableCell>
                    <TableCell>
                      <p className="font-medium">
                        {new Date(delivery.delivery_date).toLocaleDateString()}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {delivery.delivery_time}
                      </p>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-lg bg-primary/10">
                          <Container className="h-4 w-4 text-primary" />
                          {/* <Truck className="h-4 w-4 text-primary" /> */}
                        </div>
                        <span>{delivery.tank_name}</span>
                      </div>
                    </TableCell>
                    <TableCell>{delivery.tanker_name}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-lg bg-primary/10">
                          <Truck className="h-4 w-4 text-primary" />
                        </div>
                        <span>{delivery.tanker_vehicle_no || "-"}</span>
                      </div>
                    </TableCell>
                    <TableCell>{delivery.driver_name}</TableCell>
                    <TableCell>{delivery.receiver_name}</TableCell>
                    <TableCell>{delivery.gate_no} </TableCell>
                    <TableCell>{delivery.building_wing}</TableCell>
                    <TableCell className="font-bold">
                      {delivery.quantity} L
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setEditDelivery(delivery);
                          setIsEditDialogOpen(true);
                        }}
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive"
                        onClick={() => {
                          setSelectedId(delivery.delivery_id);
                          setIsDeleteDialogOpen(true);
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="flex items-center justify-between mt-4">
            <p className="text-sm text-muted-foreground">
              Showing{" "}
              {Math.min(
                filteredDeliveries.length,
                (currentPage - 1) * ITEMS_PER_PAGE + 1,
              )}{" "}
              to{" "}
              {Math.min(
                filteredDeliveries.length,
                currentPage * ITEMS_PER_PAGE,
              )}{" "}
              of {filteredDeliveries.length}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => p - 1)}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => p + 1)}
                disabled={currentPage >= totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* EDIT DIALOG */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Delivery</DialogTitle>
            <DialogDescription>Update the delivery details.</DialogDescription>
          </DialogHeader>
          {editDelivery && (
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Tank Number</Label>
                  <Select
                    value={editDelivery.tank_id?.toString()}
                    onValueChange={(value) =>
                      setEditDelivery({ ...editDelivery, tank_id: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select tank" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableTanks.map((t) => (
                        <SelectItem
                          key={t.tank_id || t.id}
                          value={(t.tank_id || t.id)?.toString()}
                        >
                          {t.tank_name || t.tank_no}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Select Water Supplier/Vendor</Label>
                  <Select
                    value={editDelivery.tanker_id?.toString()}
                    onValueChange={(value) =>
                      setEditDelivery({ ...editDelivery, tanker_id: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select tanker" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableTankers.map((t) => (
                        <SelectItem
                          key={t.tanker_id || t.id}
                          value={(t.tanker_id || t.id)?.toString()}
                        >
                          {t.tanker_name || t.tanker_no}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="tanker_vehicle_no">Tanker Vehicle No.</Label>
                <Input
                  id="tanker_vehicle_no"
                  type="text"
                  placeholder="Enter vehicle number (e.g., MH-04-1234)"
                  value={editDelivery.tanker_vehicle_no || ""}
                  onChange={(e) =>
                    setEditDelivery({
                      ...editDelivery,
                      tanker_vehicle_no: e.target.value.toUpperCase(), // Auto-capitalize for vehicle numbers
                    })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label>Quantity (Liters)</Label>
                <Input
                  type="number"
                  value={editDelivery.quantity}
                  onChange={(e) =>
                    setEditDelivery({
                      ...editDelivery,
                      quantity: parseInt(e.target.value) || 0,
                    })
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Driver Name</Label>
                  <Input
                    value={editDelivery.driver_name}
                    onChange={(e) =>
                      setEditDelivery({
                        ...editDelivery,
                        driver_name: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Receiver Name</Label>
                  <Input
                    value={editDelivery.receiver_name}
                    onChange={(e) =>
                      setEditDelivery({
                        ...editDelivery,
                        receiver_name: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Date</Label>
                  <Input
                    type="date"
                    value={editDelivery.delivery_date}
                    onChange={(e) =>
                      setEditDelivery({
                        ...editDelivery,
                        delivery_date: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Time</Label>
                  <Input
                    value={editDelivery.delivery_time}
                    onChange={(e) =>
                      setEditDelivery({
                        ...editDelivery,
                        delivery_time: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsEditDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button variant="water" onClick={handleUpdateDelivery}>
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* DELETE DIALOG */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader className="flex flex-col items-center">
            <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center mb-4">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
            <DialogTitle>Confirm Deletion</DialogTitle>
            <DialogDescription>
              Are you sure? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex sm:justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete Record
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Deliveries;
