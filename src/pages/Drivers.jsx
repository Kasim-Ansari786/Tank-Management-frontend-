import React, { useState, useEffect, useRef } from "react";
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  User,
  Truck,
  Camera,
  Phone,
  CreditCard,
  MapPin,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  getDrivers,
  createDriver,
  updateDriver,
  deleteDriver,
  getUserIdFromToken,
} from "../../api"; // Adjust path if necessary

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
import { Label } from "@/components/ui/label";

const Drivers = () => {
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  const fileInputRef = useRef(null);
  const editFileInputRef = useRef(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [driverToDelete, setDriverToDelete] = useState(null);
  const [newDriver, setNewDriver] = useState({
    name: "",
    contactNumber: "",
    licenseNumber: "",
    trackNo: "",
    aadharCardNo: "",
    vendor_name: "",
    added_date: new Date().toISOString().split("T")[0],
  });
  const [editDriver, setEditDriver] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;

  const userId = getUserIdFromToken();

  // --- 1. Fetch Data ---
  const loadDrivers = async () => {
    if (!userId) return;
    try {
      setLoading(true);
      const data = await getDrivers(userId);
      // Ensure we set an array (handle backend envelopes if necessary)
      setDrivers(data?.data || data || []);
    } catch (error) {
      toast.error("Failed to load drivers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDrivers();
  }, [userId]);

  const handleImageChange = (e, isEdit = false) => {
    const file = e?.target?.files?.[0];
    if (!file) return;
    if (imagePreview && imagePreview.startsWith("blob:")) {
      try {
        URL.revokeObjectURL(imagePreview);
      } catch (err) {}
    }

    const url = URL.createObjectURL(file);
    setImagePreview(url);

    if (isEdit) {
      setEditDriver((prev) => ({
        ...(prev || {}),
        photoFile: file,
        photoUrl: url,
      }));
    } else {
      setNewDriver((prev) => ({ ...prev, photoFile: file, photoUrl: url }));
    }
    e.target.value = null;
  };

  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith("blob:")) {
        try {
          URL.revokeObjectURL(imagePreview);
        } catch (err) {}
      }
    };
  }, [imagePreview]);

  const handleAddDriver = async () => {
    if (!newDriver.name || !newDriver.contactNumber) {
      toast.error("Name and Contact are required");
      return;
    }

    try {
      await createDriver({ ...newDriver, user_id: userId });
      toast.success("Driver added successfully");
      setIsAddDialogOpen(false);
      setNewDriver({
        name: "",
        contactNumber: "",
        licenseNumber: "",
        trackNo: "",
        aadharCardNo: "",
        added_date: new Date().toISOString().split("T")[0],
        vendor_name: newDriver.vendor_name,
      });
      loadDrivers();
    } catch (error) {
      toast.error("Failed to add driver");
    }
  };

  // --- 3. Update Data ---
  const handleEditClick = (driver) => {
    setEditDriver({ ...driver });
    setIsEditDialogOpen(true);
  };

  const handleUpdateDriver = async () => {
    if (editDriver && editDriver.name && editDriver.contactNumber) {
      try {
        await updateDriver(editDriver.id || editDriver._id, editDriver);
        toast.success("Driver updated successfully");
        setIsEditDialogOpen(false);
        setEditDriver(null);
        loadDrivers();
      } catch (error) {
        toast.error("Failed to update driver");
      }
    }
  };

  // --- 4. Delete Data ---
  const handleDeleteClick = (driver) => {
    setDriverToDelete(driver);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!driverToDelete) return;
    try {
      await deleteDriver(driverToDelete.id || driverToDelete._id);
      toast.success("Driver deleted");
      setIsDeleteDialogOpen(false);
      setDriverToDelete(null);
      loadDrivers();
    } catch (error) {
      toast.error("Failed to delete driver");
    }
  };

  const filteredDrivers = drivers.filter((driver) => {
    const name = (
      driver.driver_name ??
      driver.name ??
      driver.fullName ??
      driver.full_name ??
      ""
    )
      .toString()
      .toLowerCase();
    return (
      name.includes(search.toLowerCase()) ||
      (driver.contactNumber || "").includes(search) ||
      (driver.trackNo || "")
        .toString()
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  });

  const totalPages = Math.ceil(filteredDrivers.length / recordsPerPage);
  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
  const currentRecords = filteredDrivers.slice(
    indexOfFirstRecord,
    indexOfLastRecord,
  );

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-heading font-bold text-foreground">
            Driver Management
          </h1>
          <p className="text-muted-foreground">Manage your delivery drivers</p>
        </div>

        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="water">
              <Plus className="h-4 w-4 mr-2" />
              Add Driver
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add New Driver</DialogTitle>
              <DialogDescription>
                Enter the details for the new driver.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
              <div className="flex flex-col items-center justify-center space-y-2 pb-4">
                <div
                  className="relative group cursor-pointer"
                  onClick={() => fileInputRef.current.click()}
                >
                  <Avatar className="h-24 w-24 border-2 border-dashed border-muted-foreground/50 group-hover:opacity-80 transition-opacity">
                    <AvatarImage src={imagePreview} />
                    <AvatarFallback className="bg-secondary">
                      <User className="h-10 w-10 text-muted-foreground" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20 rounded-full">
                    <Camera className="h-6 w-6 text-white" />
                  </div>
                  <input
                    type="file"
                    ref={fileInputRef}
                    hidden
                    accept="image/*"
                    onChange={(e) => handleImageChange(e, false)}
                  />
                </div>
                <Label className="text-xs text-muted-foreground">
                  Upload Profile Picture
                </Label>
              </div>
              <div className="space-y-2">
                <Label htmlFor="name">Driver Name *</Label>
                <Input
                  id="name"
                  placeholder="Enter full name"
                  value={newDriver.name}
                  onChange={(e) =>
                    setNewDriver({ ...newDriver, name: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contactNumber">Contact Number *</Label>
                <Input
                  id="contactNumber"
                  placeholder="e.g., +91 98765 43210"
                  value={newDriver.contactNumber}
                  onChange={(e) =>
                    setNewDriver({
                      ...newDriver,
                      contactNumber: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="licenseNumber">License Number</Label>
                <Input
                  id="licenseNumber"
                  placeholder="e.g., DL-2024-005"
                  value={newDriver.licenseNumber}
                  onChange={(e) =>
                    setNewDriver({
                      ...newDriver,
                      licenseNumber: e.target.value,
                    })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="vendorName">Vendor Name</Label>
                <Input
                  id="vendorName"
                  placeholder="e.g., AquaFlow Distributors"
                  value={newDriver.vendor_name}
                  onChange={(e) =>
                    setNewDriver({
                      ...newDriver,
                      vendor_name: e.target.value,
                    })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="trackNo">Tanker Vehicle No</Label>
                <Input
                  id="trackNo"
                  placeholder="e.g., TRK-005"
                  value={newDriver.trackNo}
                  onChange={(e) =>
                    setNewDriver({ ...newDriver, trackNo: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="aadharCardNo">Aadhar Card No</Label>
                <Input
                  id="aadharCardNo"
                  placeholder="e.g., 1234-5678-9012"
                  value={newDriver.aadharCardNo}
                  onChange={(e) =>
                    setNewDriver({ ...newDriver, aadharCardNo: e.target.value })
                  }
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setIsAddDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button variant="water" onClick={handleAddDriver}>
                Add Driver
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Driver</DialogTitle>
            <DialogDescription>Update the driver details.</DialogDescription>
          </DialogHeader>
          {editDriver && (
            <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
              <div className="flex flex-col items-center justify-center space-y-2 pb-4">
                <div
                  className="relative group cursor-pointer"
                  onClick={() => editFileInputRef.current?.click()}
                >
                  <Avatar className="h-24 w-24 border-2 border-dashed border-muted-foreground/50 group-hover:opacity-80 transition-opacity">
                    <AvatarImage
                      src={
                        editDriver.photoUrl ||
                        editDriver.profile_image ||
                        undefined
                      }
                    />
                    <AvatarFallback className="bg-secondary">
                      <User className="h-10 w-10 text-muted-foreground" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20 rounded-full">
                    <Camera className="h-6 w-6 text-white" />
                  </div>
                  <input
                    type="file"
                    ref={editFileInputRef}
                    hidden
                    accept="image/*"
                    onChange={(e) => handleImageChange(e, true)}
                  />
                </div>
                <Label className="text-xs text-muted-foreground">
                  Upload Profile Picture
                </Label>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-name">Driver Name *</Label>
                <Input
                  id="edit-name"
                  value={editDriver.name}
                  onChange={(e) =>
                    setEditDriver({ ...editDriver, name: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-contactNumber">Contact Number *</Label>
                <Input
                  id="edit-contactNumber"
                  value={editDriver.contactNumber}
                  onChange={(e) =>
                    setEditDriver({
                      ...editDriver,
                      contactNumber: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-licenseNumber">License Number</Label>
                <Input
                  id="edit-licenseNumber"
                  value={editDriver.licenseNumber || ""}
                  onChange={(e) =>
                    setEditDriver({
                      ...editDriver,
                      licenseNumber: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-trackNo">Tanker Vehicle No</Label>
                <Input
                  id="edit-trackNo"
                  value={editDriver.trackNo || ""}
                  onChange={(e) =>
                    setEditDriver({ ...editDriver, trackNo: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-vendorName">Vendor Name</Label>
                <Input
                  id="edit-vendorName"
                  value={editDriver.vendor_name || ""}
                  onChange={(e) =>
                    setEditDriver({
                      ...editDriver,
                      vendor_name: e.target.value,
                    })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-aadharCardNo">Aadhar Card No</Label>
                <Input
                  id="edit-aadharCardNo"
                  value={editDriver.aadharCardNo || ""}
                  onChange={(e) =>
                    setEditDriver({
                      ...editDriver,
                      aadharCardNo: e.target.value,
                    })
                  }
                />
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
            <Button variant="water" onClick={handleUpdateDriver}>
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Card className="border-0 shadow-md">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <CardTitle className="text-lg">All Drivers</CardTitle>
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search drivers..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border overflow-hidden overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-secondary/50">
                  <TableHead className="w-[60px]">Sr. No</TableHead>
                  <TableHead>Driver Name</TableHead>
                  <TableHead>Contact Number</TableHead>
                  <TableHead>License Number</TableHead>
                  <TableHead>Tanker Vehicle No</TableHead>
                  <TableHead>Vendor Name</TableHead>
                  <TableHead>Aadhar Card No</TableHead>
                  <TableHead>Added Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center">
                      <Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" />
                    </TableCell>
                  </TableRow>
                ) : filteredDrivers.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="h-24 text-center text-muted-foreground"
                    >
                      No drivers found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredDrivers.map((driver, index) => (
                    <TableRow key={driver.id || driver._id}>
                      <TableCell className="font-medium text-muted-foreground">
                        {index + 1}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Avatar className="h-8 w-8">
                            <AvatarImage
                              src={
                                driver.profile_image ||
                                driver.photoUrl ||
                                undefined
                              }
                            />
                            <AvatarFallback>
                              <User className="h-4 w-4 text-muted-foreground" />
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-medium">
                            {driver.driver_name ??
                              driver.name ??
                              driver.fullName ??
                              driver.full_name ??
                              "-"}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Phone className="h-3.5 w-3.5" />
                          {driver.contactNumber}
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {driver.licenseNumber || "-"}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="p-1.5 rounded-lg bg-primary/10">
                            <Truck className="h-4 w-4 text-primary" />
                          </div>
                          <span> {driver.trackNo || "-"}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {driver.vendor_name || "-"}
                      </TableCell>
                      {/* <TableCell>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <MapPin className="h-3.5 w-3.5" />
                          {driver.trackNo || "-"}
                        </div>
                      </TableCell> */}
                      <TableCell>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <CreditCard className="h-3.5 w-3.5" />
                          {driver.aadharCardNo || "-"}
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {(() => {
                          const raw = driver.added_date;
                          if (!raw) return "-";
                          const d = new Date(raw);
                          if (Number.isNaN(d.getTime())) return "-";
                          return d.toLocaleDateString();
                        })()}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleEditClick(driver)}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-red-500 hover:bg-red-50"
                          onClick={() => {
                            setDriverToDelete(driver);
                            setIsDeleteDialogOpen(true);
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4">
              <p className="text-sm text-muted-foreground">
                Showing {indexOfFirstRecord + 1} to{" "}
                {Math.min(indexOfLastRecord, filteredDrivers.length)} of{" "}
                {filteredDrivers.length}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => paginate(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (num) => (
                      <Button
                        key={num}
                        variant={currentPage === num ? "water" : "outline"}
                        size="sm"
                        className="w-8"
                        onClick={() => paginate(num)}
                      >
                        {num}
                      </Button>
                    ),
                  )}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => paginate(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader className="flex flex-col items-center">
            <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center mb-4">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
            <DialogTitle className="text-center">Confirm Deletion</DialogTitle>
            <DialogDescription className="text-center">
              Are you sure you want to delete{" "}
              <strong className="text-foreground">
                {driverToDelete?.name}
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

export default Drivers;
