import React, { useState, useEffect, useRef } from "react";
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Loader2,
  Database,
  ChevronLeft,
  AlertTriangle,
  ChevronRight,
  Container,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
// Ensure deleteTank is exported from your api.js
import { fetchTanks, addTank, updateTank, deleteTank } from "../../api";

const Tanks = () => {
  const [tanks, setTanks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState("add");
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [tankToDelete, setTankToDelete] = useState(null);
  const autoSaveTimer = useRef({});
  const [isAutoSaving, setIsAutoSaving] = useState(false);

  const initialFormState = {
    tank_no: "",
    tank_name: "",
    tank_type: "",
    total_capacity: "",
    location: "",
    material: "",
    diameter: "",
    height: "",
    current_level_liters: "",
    id: null,
  };
  const [formData, setFormData] = useState(initialFormState);
  const [currentLevels, setCurrentLevels] = useState({});
  const [reserveValues, setReserveValues] = useState({});

  const handleLevelChange = (key, value, tankId) => {
    setCurrentLevels((prev) => ({
      ...prev,
      [key]: value,
    }));
    // schedule per-row autosave
    scheduleAutoSaveForKey(key, tankId, value, 'current_level_liters');
  };

  const handleReserveChange = (key, value, tankId) => {
    setReserveValues((prev) => ({ ...prev, [key]: value }));
    scheduleAutoSaveForKey(key + '_reserve', tankId, value, 'capacity_liters');
  };

  const scheduleAutoSaveForKey = (key, tankId, value, fieldName = "current_level_liters") => {
    if (!tankId) return;
    // clear existing timer for this key
    if (autoSaveTimer.current[key]) clearTimeout(autoSaveTimer.current[key]);
    autoSaveTimer.current[key] = setTimeout(async () => {
      try {
        const num = Number(value);
        if (Number.isNaN(num)) return;
        setIsAutoSaving(true);
        const payload = {};
        payload[fieldName] = num;
        const resp = await updateTank(tankId, payload);
        const updated = resp?.tank || resp;
        if (updated) {
          setTanks((prev) =>
            prev.map((t) => {
              const tid = String(t.id ?? t._id ?? t.tank_id ?? "");
              const fid = String(tankId ?? "");
              if (tid === fid) {
                const merged = { ...t, ...updated };
                if (!merged.updated_at && !merged.updatedAt) {
                  merged.updated_at = new Date().toISOString();
                }
                return merged;
              }
              return t;
            }),
          );
        } else {
          // If backend returned no updated object, optimistically set updated_at and the changed field
          setTanks((prev) =>
            prev.map((t) => {
              const tid = String(t.id ?? t._id ?? t.tank_id ?? "");
              const fid = String(tankId ?? "");
              if (tid === fid) {
                const patched = { ...t };
                patched[fieldName] = Number(value);
                patched.updated_at = new Date().toISOString();
                return patched;
              }
              return t;
            }),
          );
        }
      } catch (err) {
        console.error("Autosave row error:", err);
        toast.error("Failed to autosave value");
      } finally {
        setIsAutoSaving(false);
        // clear timer entry
        if (autoSaveTimer.current[key]) {
          clearTimeout(autoSaveTimer.current[key]);
          delete autoSaveTimer.current[key];
        }
      }
    }, 800);
  };

  const loadTanks = async () => {
    try {
      setLoading(true);
      const data = await fetchTanks();
      // Flexible extraction to handle different API response shapes
      const list = Array.isArray(data) ? data : data?.data || data?.tanks || [];
      setTanks(list);
    } catch (error) {
      toast.error("Failed to load tanks");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTanks();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  // --- Handlers ---

  const handleOpenAdd = () => {
    setDialogMode("add");
    setFormData(initialFormState);
    setIsDialogOpen(true);
  };

  const handleOpenEdit = (tank) => {
    // Robustly detect ID and mapped fields from possible API shapes
    const tankId =
      tank._id ||
      tank.id ||
      tank.tank_id ||
      tank.tankId ||
      (tank.tank && (tank.tank._id || tank.tank.id || tank.tank.tank_id));

    if (!tankId) {
      console.error("Tank object structure:", tank);
      toast.error("Error: Could not identify tank record ID");
      return;
    }

    setDialogMode("edit");
    setFormData({
      tank_no:
        tank.tank_no ??
        tank.tankNumber ??
        tank.tank_number ??
        tank.tankNo ??
        "",
      tank_name: tank.tank_name ?? tank.name ?? tank.tankName ?? "",
      tank_type: tank.tank_type ?? tank.type ?? "",
      total_capacity:
        (tank.total_capacity ?? tank.capacity ?? tank.totalCapacity)
          ? String(tank.total_capacity ?? tank.capacity ?? tank.totalCapacity)
          : "",
      location: tank.location ?? tank.address ?? "",
      material: tank.material ?? "",
      diameter: tank.diameter ?? "",
      height: tank.height ?? "",
      // compute current_level_liters for edit form
      current_level_liters:
        tank.current_level_liters ??
        (function () {
          const cap = Number(
            tank.total_capacity ?? tank.capacity ?? tank.totalCapacity ?? NaN,
          );
          const pctCandidates = [
            tank.current_level,
            tank.currentLevel,
            tank.level,
            tank.level_percentage,
            tank.levelPercent,
            tank.current_level_percent,
            tank.current_level_percentage,
          ];
          const pctRaw = pctCandidates.find(
            (v) => v !== undefined && v !== null,
          );
          if (!Number.isNaN(cap) && pctRaw !== undefined && pctRaw !== null) {
            const pctNum = Number(pctRaw);
            if (!Number.isNaN(pctNum)) {
              if (pctNum > 0 && pctNum <= 1)
                return String(Math.round(cap * pctNum));
              return String(Math.round(cap * (pctNum / 100)));
            }
          }
          return "";
        })(),
      id: tankId,
    });
    setIsDialogOpen(true);
  };

  useEffect(() => {
    return () => {
      if (autoSaveTimer.current) {
        Object.values(autoSaveTimer.current).forEach((t) => clearTimeout(t));
        autoSaveTimer.current = {};
      }
    };
  }, []);

  const handleSave = async () => {
    if (!formData.tank_no || !formData.tank_name || !formData.total_capacity) {
      toast.error("Tank Number, Name, and Capacity are required");
      return;
    }

    setIsSubmitting(true);
    try {
      if (dialogMode === "edit") {
        if (!formData.id) {
          throw new Error("Missing Tank ID for update");
        }

        const payload = {
          ...formData,
          total_capacity: Number(formData.total_capacity),
          current_level_liters:
            formData.current_level_liters !== ""
              ? Number(formData.current_level_liters)
              : null,
        };

        const response = await updateTank(formData.id, payload);
        const updatedTank = response?.tank || response;
        setTanks((prev) =>
          prev.map((t) => {
            const left = String(t.id ?? t._id ?? t.tank_id ?? "");
            const right = String(formData.id ?? "");
            if (left === right) {
              const merged = { ...t, ...(updatedTank || {}) };
              if (!merged.updated_at && !merged.updatedAt) merged.updated_at = new Date().toISOString();
              return merged;
            }
            return t;
          }),
        );
        toast.success("Tank updated successfully");
      } else {
        const payload = {
          ...formData,
          total_capacity: Number(formData.total_capacity),
          current_level_liters:
            formData.current_level_liters !== ""
              ? Number(formData.current_level_liters)
              : null,
          status: "ACTIVE",
        };
        const saved = await addTank(payload);
        const savedTank = saved?.tank || saved || {};
        if (!savedTank.updated_at && !savedTank.updatedAt) savedTank.updated_at = new Date().toISOString();
        setTanks((prev) => [savedTank, ...prev]);
        toast.success("Tank registered successfully!");
      }
      setIsDialogOpen(false);
    } catch (error) {
      const msg =
        error.response?.data?.message || error.message || "Failed to save tank";
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    const rawId =
      tankToDelete?.tank_id ?? tankToDelete?.id ?? tankToDelete?._id;
    if (!rawId) return;

    const id = rawId;
    try {
      setIsSubmitting(true);
      const resp = await deleteTank(id);
      if (resp?.success) {
        const normalizedId = String(id);
        setTanks((prev) =>
          prev.filter((t) => {
            const tid = String(t.id ?? t._id ?? t.tank_id ?? "");
            return tid !== normalizedId;
          }),
        );
        toast.success(resp.message || "Tank deleted successfully");
        setIsDeleteDialogOpen(false);
      } else {
        toast.error(resp?.error || resp?.message || "Failed to delete tank");
      }
    } catch (error) {
      console.error("[Tanks] confirmDelete error:", error);
      toast.error("Failed to delete tank");
    } finally {
      setIsSubmitting(false);
      setTankToDelete(null);
    }
  };

  // --- Search & Pagination Logic ---
  const filteredTanks = tanks.filter((t) => {
    const q = search.toLowerCase();
    const tankNumber = (t?.tank_no || "").toString().toLowerCase();
    const tankName = (t?.tank_name || "").toString().toLowerCase();
    return tankNumber.includes(q) || tankName.includes(q);
  });

  const totalPages = Math.ceil(filteredTanks.length / recordsPerPage);
  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
  const currentRecords = filteredTanks.slice(
    indexOfFirstRecord,
    indexOfLastRecord,
  );

  const getStatusColor = (pct) => {
    if (pct <= 20) return "bg-red-500";
    if (pct <= 50) return "bg-amber-500";
    return "bg-emerald-500";
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tank Management</h1>
          <p className="text-muted-foreground">
            Monitor industrial tank inventory and levels.
          </p>
        </div>

        <Button
          onClick={handleOpenAdd}
          className="bg-blue-600 hover:bg-blue-700"
          variant="water"
        >
          <Plus className="h-4 w-4 mr-2" /> Add Tank
        </Button>
      </div>

      <Card className="shadow-sm">
        <CardHeader className="pb-3">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by number or name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex flex-col items-center justify-center py-10 space-y-4">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
              <p className="text-sm text-muted-foreground">
                Loading tank data...
              </p>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow className="bg-secondary/40">
                    <TableHead>Sr No.</TableHead>
                    <TableHead>Tank Number</TableHead>
                    <TableHead>Building-Wing</TableHead>
                    <TableHead>Tank Type</TableHead>
                    <TableHead>Total Capacity (L)</TableHead>
                    <TableHead>Reserve Capacity (L/%)</TableHead>
                    <TableHead>Current Level (L)</TableHead>
                    <TableHead>Date / Time</TableHead>
                    <TableHead>Material</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {filteredTanks.map((tank, index) => {
                    const keyId = tank.id ?? tank._id ?? tank.tank_id ?? index;

                    const displayNumber =
                      tank.tankNumber ?? tank.tank_no ?? "-";

                    const buildingWing =
                      tank.buildingWing ??
                      tank.building_wing ??
                      tank.location ??
                      "-";

                    const tankType = tank.tankType ?? tank.tank_type ?? "-";

                    const capacityVal =
                      tank.capacity ??
                      tank.total_capacity ??
                      tank.totalCapacity ??
                      null;



                    // ---- CURRENT LEVEL CALCULATION ----
                    let calculatedLevel = "";

                    const capacityliters = tank.capacity_liters ?? tank.capacity_liters ?? tank.capacity_liters ?? null;


                    if (
                      tank.current_level_liters !== undefined &&
                      tank.current_level_liters !== null
                    ) {
                      calculatedLevel = Number(tank.current_level_liters);
                    } else {
                      const pctCandidates = [
                        tank.current_level,
                        tank.currentLevel,
                        tank.level,
                        tank.level_percentage,
                        tank.levelPercent,
                      ];

                      const pctRaw = pctCandidates.find(
                        (v) => v !== undefined && v !== null,
                      );

                      if (capacityVal && pctRaw !== undefined) {
                        const pctNum = Number(pctRaw);
                        const capNum = Number(capacityVal);

                        if (!isNaN(pctNum) && !isNaN(capNum)) {
                          calculatedLevel =
                            pctNum <= 1
                              ? capNum * pctNum
                              : capNum * (pctNum / 100);
                        }
                      }
                    }

                    const currentLevelValue =
                      currentLevels[keyId] ??
                      (calculatedLevel !== ""
                        ? Math.round(calculatedLevel)
                        : "");

                    const capacityStr =
                      capacityVal && !isNaN(capacityVal)
                        ? Number(capacityVal).toLocaleString() + " L"
                        : "-";

                    const updatedRaw =
                      tank.updated_at ??
                      tank.updatedAt ??
                      tank.modified_at ??
                      tank.modifiedAt ??
                      null;

                    const updatedAtStr = updatedRaw
                      ? new Date(updatedRaw).toLocaleString()
                      : "-";

                    return (
                      <TableRow key={keyId}>
                        <TableCell className="font-medium">
                          {index + 1}
                        </TableCell>

                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="p-1.5 rounded-lg bg-primary/10">
                              <Container className="h-4 w-4 text-primary" />
                            </div>
                            <span className="font-medium">{displayNumber}</span>
                          </div>
                        </TableCell>

                        <TableCell>{buildingWing}</TableCell>
                        <TableCell>{tankType}</TableCell>
                        <TableCell>{capacityStr}</TableCell>

                        {/* ✅ RESERVE CAPACITY (editable) */}
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Input
                              type="number"
                              min="0"
                              placeholder="L or %"
                              value={
                                reserveValues[keyId] ??
                                (tank.capacity_liters ?? tank.reserve_capacity ?? "")
                              }
                              onChange={(e) =>
                                handleReserveChange(
                                  keyId,
                                  e.target.value,
                                  tank.id ?? tank._id ?? tank.tank_id,
                                )
                              }
                              className="w-36"
                            />
                            {isAutoSaving && (
                              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                            )}
                          </div>
                        </TableCell>

                        
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Input
                              type="number"
                              min="0"
                              placeholder="Enter level"
                              value={currentLevelValue}
                              onChange={(e) =>
                                handleLevelChange(
                                  keyId,
                                  e.target.value,
                                  tank.id ?? tank._id ?? tank.tank_id,
                                )
                              }
                              className="w-32"
                            />
                            {isAutoSaving && (
                              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                            )}
                          </div>
                        </TableCell>

                        <TableCell className="text-muted-foreground">
                          {updatedAtStr}
                        </TableCell>

                        <TableCell>{tank.material || "-"}</TableCell>

                        <TableCell className="text-right space-x-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleOpenEdit(tank)}
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>

                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-red-500 hover:bg-red-50"
                            onClick={() => {
                              setTankToDelete(tank);
                              setIsDeleteDialogOpen(true);
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>

              {filteredTanks.length > recordsPerPage && (
                <div className="flex items-center justify-between px-2 py-4 border-t">
                  <p className="text-sm text-muted-foreground">
                    Showing{" "}
                    <span className="font-medium">
                      {indexOfFirstRecord + 1}
                    </span>{" "}
                    to{" "}
                    <span className="font-medium">
                      {Math.min(indexOfLastRecord, filteredTanks.length)}
                    </span>{" "}
                    of{" "}
                    <span className="font-medium">{filteredTanks.length}</span>{" "}
                    results
                  </p>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setCurrentPage((prev) => Math.max(prev - 1, 1))
                      }
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <div className="text-sm font-medium">
                      Page {currentPage} of {totalPages}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                      }
                      disabled={currentPage === totalPages}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>
              {dialogMode === "edit"
                ? "Edit Tank Information"
                : "Register New Tank"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label>Tank Number</Label>
              <Input
                value={formData.tank_no}
                onChange={(e) =>
                  setFormData({ ...formData, tank_no: e.target.value })
                }
                placeholder="T-101"
              />
            </div>
            <div className="space-y-2">
              <Label>Tank Name</Label>
              <Input
                value={formData.tank_name}
                onChange={(e) =>
                  setFormData({ ...formData, tank_name: e.target.value })
                }
                placeholder="Main Storage"
              />
            </div>

            <div className="space-y-2">
              <Label>Tank Type</Label>
              <Select
                value={formData.tank_type}
                onValueChange={(v) =>
                  setFormData({ ...formData, tank_type: v })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Underground">Underground</SelectItem>
                  <SelectItem value="Overhead">Overhead</SelectItem>
                  <SelectItem value="Ground Level">Ground Level</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {/* <div className="space-y-2">
              <Label>Tank Type</Label>
              <Input
                value={formData.tank_type}
                onChange={(e) =>
                  setFormData({ ...formData, tank_type: e.target.value })
                }
                placeholder="Cylindrical"
              />
            </div> */}
            <div className="space-y-2">
              <Label>Total Capacity (L)</Label>
              <Input
                type="number"
                value={formData.total_capacity}
                onChange={(e) =>
                  setFormData({ ...formData, total_capacity: e.target.value })
                }
                placeholder="5000"
              />
            </div>
            <div className="space-y-2">
              <Label>Current Level (L)</Label>
              <Input
                type="number"
                value={formData.current_level_liters}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    current_level_liters: e.target.value,
                  })
                }
                placeholder="e.g., 2500"
              />
            </div>
            <div className="space-y-2">
              <Label>Location</Label>
              <Input
                value={formData.location}
                onChange={(e) =>
                  setFormData({ ...formData, location: e.target.value })
                }
                placeholder="North Wing"
              />
            </div>

            <div className="space-y-2">
              <Label>Material</Label>
              <Select
                value={formData.material}
                onValueChange={(v) =>
                  setFormData({ ...formData, material: v })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select material" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Concrete">Concrete</SelectItem>
                  <SelectItem value="Steel">Steel</SelectItem>
                  <SelectItem value="Plastic">Plastic</SelectItem>
                  <SelectItem value="Fiberglass">Fiberglass</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {/* <div className="space-y-2">
              <Label>Material</Label>
              <Input
                value={formData.material}
                onChange={(e) =>
                  setFormData({ ...formData, material: e.target.value })
                }
                placeholder="Stainless Steel"
              />
            </div> */}
            <div className="space-y-2">
              <Label>Diameter (m)</Label>
              <Input
                value={formData.diameter}
                onChange={(e) =>
                  setFormData({ ...formData, diameter: e.target.value })
                }
                placeholder="2.5"
              />
            </div>
            <div className="space-y-2">
              <Label>Height (m)</Label>
              <Input
                value={formData.height}
                onChange={(e) =>
                  setFormData({ ...formData, height: e.target.value })
                }
                placeholder="5.0"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isSubmitting}>
              {isSubmitting && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {dialogMode === "edit" ? "Update Record" : "Confirm Registration"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader className="flex flex-col items-center">
            <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center mb-4">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
            <DialogTitle className="text-center">Confirm Deletion</DialogTitle>
            <DialogDescription className="text-center">
              Are you sure you want to delete{" "}
              <strong>
                {tankToDelete?.tank_name ??
                  tankToDelete?.tank_no ??
                  tankToDelete?.tankNumber ??
                  "this tank"}
              </strong>
              ? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="grid grid-cols-2 gap-2 mt-4">
            <Button
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Tanks;
