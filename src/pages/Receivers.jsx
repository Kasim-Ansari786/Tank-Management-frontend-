import React, { useState, useEffect } from "react";
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Loader2,
  Calendar,
  Clock,
  AlertTriangle,
  User,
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
import { Label } from "@/components/ui/label";
import { format, parseISO, isValid, add } from "date-fns";
import {
  createReceiver,
  getReceivers,
  updateReceiver,
  deleteReceiver,
  getUserIdFromToken,
} from "../../api";
import { useAuth } from "@/contexts/AuthContext";

const Receivers = ({ userId }) => {
  const [receivers, setReceivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const initialFormState = {
    name: "",
    contactNumber: "",
    location: "",
    gateNo: "",
    employeeId: "",
    designation: "",
    addedDate: format(new Date(), "yyyy-MM-dd"),
    addedTime: format(new Date(), "HH:mm"),
  };

  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;

  const [newReceiver, setNewReceiver] = useState(initialFormState);
  const [editReceiver, setEditReceiver] = useState(null);
  const [receiverToDelete, setReceiverToDelete] = useState(null);
  const { user } = useAuth();

  const effectiveUserId = userId || user?.id || getUserIdFromToken();

  const fetchReceivers = async () => {
    if (!effectiveUserId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const res = await getReceivers(effectiveUserId);
      let data = Array.isArray(res) ? res : (res?.data ?? res?.rows ?? []);
      const normalizedData = data.map((r) => ({
        ...r,
        name: r.name || r.receiver_name || "",
        contactNumber: r.contactNumber || r.contact_number || "",
        location: r.location || "",
        employeeId: r.employeeId ?? r.employee_id ?? r.emp_id ?? r.empId ?? "",
        designation: r.designation ?? r.title ?? r.position ?? "",
        addedDate: r.addedDate || r.added_date || "",
        addedTime: r.addedTime || r.added_time || "",
        gateNo: r.gateNo || r.gate_no || "",
      }));

      setReceivers(normalizedData);
    } catch (error) {
      console.error("Failed to fetch receivers:", error);
      toast.error("Could not load receivers list");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReceivers();
  }, [effectiveUserId]);

  useEffect(() => {
    fetchReceivers();
  }, [userId]);

  const handleAddReceiver = async () => {
    if (!newReceiver.name) {
      toast.error("Receiver name is required");
      return;
    }

    const promise = async () => {
      const payload = {
        user_id: userId,
        receiver_name: newReceiver.name,
        contact_number: newReceiver.contactNumber,
        location: newReceiver.location,
        gate_no: newReceiver.gateNo,
        employeeId: newReceiver.employeeId || null,
        designation: newReceiver.designation || null,
        added_date: newReceiver.addedDate,
        added_time: newReceiver.addedTime,
      };

      await createReceiver(payload);
      setIsAddDialogOpen(false);
      setNewReceiver(initialFormState);
      fetchReceivers();
    };

    toast.promise(promise(), {
      loading: "Creating receiver...",
      success: "Receiver added successfully!",
      error: (err) =>
        `Error: ${err.response?.data?.message || "Server Error (500)"}`,
    });
  };

  const handleUpdateReceiver = async () => {
    // backend uses `receiver_id` for the primary key in responses
    const id =
      editReceiver?.receiver_id || editReceiver?.id || editReceiver?._id;
    if (!id || !editReceiver?.name) {
      toast.error("Receiver name is required");
      return;
    }

    try {
      // Build minimal payload expected by backend (snake_case)
      const payload = {
        receiver_name: editReceiver.name,
        contact_number: editReceiver.contactNumber || null,
        location: editReceiver.location || null,
        gate_no: editReceiver.gateNo || null,
        employeeId: editReceiver.employeeId || null,
        designation: editReceiver.designation || null,
        added_date: editReceiver.addedDate || null,
        added_time: editReceiver.addedTime || null,
      };

      await updateReceiver(id, payload);
      toast.success("Receiver updated successfully");
      setIsEditDialogOpen(false);
      setEditReceiver(null);
      fetchReceivers();
    } catch (error) {
      console.error("Error updating receiver:", error);
      toast.error(error.response?.data?.message || "Failed to update receiver");
    }
  };

  const confirmDelete = async () => {
    if (!receiverToDelete) return;
    try {
      const id =
        receiverToDelete.receiver_id ||
        receiverToDelete.id ||
        receiverToDelete._id;
      if (!id) {
        toast.error("Could not determine receiver id to delete");
        setIsDeleteDialogOpen(false);
        setReceiverToDelete(null);
        return;
      }
      await deleteReceiver(id);
      toast.success("Receiver deleted successfully");
      setIsDeleteDialogOpen(false);
      setReceiverToDelete(null);
      fetchReceivers();
    } catch (error) {
      toast.error("Failed to delete receiver");
    }
  };

  const handleEditClick = (receiver) => {
    let formattedDate = initialFormState.addedDate;
    if (receiver.addedDate) {
      const dateObj = new Date(receiver.addedDate);
      if (isValid(dateObj)) {
        formattedDate = format(dateObj, "yyyy-MM-dd");
      }
    }
    setEditReceiver({ ...receiver, addedDate: formattedDate });
    setIsEditDialogOpen(true);
  };

  const filteredReceivers = receivers.filter(
    (receiver) =>
      receiver.name?.toLowerCase().includes(search.toLowerCase()) ||
      receiver.contactNumber?.includes(search) ||
      receiver.location?.toLowerCase().includes(search.toLowerCase()) ||
      receiver.gateNo?.toLowerCase().includes(search.toLowerCase()),
  );

  const formatDateDisplay = (dateStr) => {
    if (!dateStr) return "-";
    const date = new Date(dateStr);
    return isValid(date) ? format(date, "dd/MM/yyyy") : "-";
  };

  const totalPages = Math.ceil(filteredReceivers.length / recordsPerPage);
  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
  const currentRecords = filteredReceivers.slice(
    indexOfFirstRecord,
    indexOfLastRecord,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Receiver Management
          </h1>
          <p className="text-muted-foreground">
            Manage water delivery receivers
          </p>
        </div>

        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="water" className="bg-blue-600 hover:bg-blue-700">
              <Plus className="h-4 w-4 mr-2" />
              Add Receiver
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add New Receiver</DialogTitle>
              <DialogDescription>
                Enter details for the new receiver.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Receiver Name *</Label>
                <Input
                  id="name"
                  placeholder="e.g. John Doe"
                  value={newReceiver.name}
                  onChange={(e) =>
                    setNewReceiver({ ...newReceiver, name: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="employeeId">Employee ID</Label>
                <Input
                  id="employeeId"
                  placeholder="e.g., EMP-001"
                  value={newReceiver.employeeId}
                  onChange={(e) =>
                    setNewReceiver({
                      ...newReceiver,
                      employeeId: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="designation">Designation</Label>
                <Input
                  id="designation"
                  placeholder="e.g., Manager"
                  value={newReceiver.designation}
                  onChange={(e) =>
                    setNewReceiver({
                      ...newReceiver,
                      designation: e.target.value,
                    })
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="contactNumber">Contact Number</Label>
                  <Input
                    id="contactNumber"
                    value={newReceiver.contactNumber}
                    onChange={(e) =>
                      setNewReceiver({
                        ...newReceiver,
                        contactNumber: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gateNo">Gate No</Label>
                  <Input
                    id="gateNo"
                    value={newReceiver.gateNo}
                    onChange={(e) =>
                      setNewReceiver({ ...newReceiver, gateNo: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Building-wing</Label>
                <Input
                  id="location"
                  value={newReceiver.location}
                  onChange={(e) =>
                    setNewReceiver({ ...newReceiver, location: e.target.value })
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="addedDate">Added Date</Label>
                  <Input
                    id="addedDate"
                    type="date"
                    value={newReceiver.addedDate}
                    onChange={(e) =>
                      setNewReceiver({
                        ...newReceiver,
                        addedDate: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="addedTime">Added Time</Label>
                  <Input
                    id="addedTime"
                    type="time"
                    value={newReceiver.addedTime}
                    onChange={(e) =>
                      setNewReceiver({
                        ...newReceiver,
                        addedTime: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="water"
                onClick={() => setIsAddDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button variant="water" onClick={handleAddReceiver}>Add Receiver</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Receiver</DialogTitle>
            <DialogDescription>
              Update the receiver's details below.
            </DialogDescription>
          </DialogHeader>
          {editReceiver && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Receiver Name *</Label>
                <Input
                  id="edit-name"
                  value={editReceiver.name}
                  onChange={(e) =>
                    setEditReceiver({ ...editReceiver, name: e.target.value })
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-phone">Contact</Label>
                  <Input
                    id="edit-phone"
                    value={editReceiver.contactNumber || ""}
                    onChange={(e) =>
                      setEditReceiver({
                        ...editReceiver,
                        contactNumber: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-gateNo">Gate No</Label>
                  <Input
                    id="edit-gateNo"
                    value={editReceiver.gateNo || ""}
                    onChange={(e) =>
                      setEditReceiver({
                        ...editReceiver,
                        gateNo: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-designation">Designation</Label>
                  <Input
                    id="edit-designation"
                    value={editReceiver.designation || ""}
                    onChange={(e) => setEditReceiver({ ...editReceiver, designation: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-employeeId">Employee ID</Label>
                  <Input
                    id="edit-employeeId"
                    value={editReceiver.employeeId || ""}
                    onChange={(e) => setEditReceiver({ ...editReceiver, employeeId: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-location">building-wing</Label>
                <Input
                  id="edit-location"
                  value={editReceiver.location || ""}
                  onChange={(e) =>
                    setEditReceiver({
                      ...editReceiver,
                      location: e.target.value,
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
            <Button onClick={handleUpdateReceiver}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Card className="border-0 shadow-md">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <CardTitle className="text-lg">All Receivers</CardTitle>
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search receivers..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead className="w-[80px]">Sr. No</TableHead>
                  <TableHead>Receiver Name</TableHead>
                  <TableHead>Contact Number</TableHead>
                    <TableHead>Building-wing</TableHead>
                    <TableHead>Designation</TableHead>
                    <TableHead>Employee ID</TableHead>
                    <TableHead>Gate No</TableHead>
                    <TableHead>Added Date</TableHead>
                    <TableHead>Added Time</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center py-10">
                      <Loader2 className="h-6 w-6 animate-spin mx-auto text-blue-500" />
                    </TableCell>
                  </TableRow>
                ) : filteredReceivers.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={10}
                      className="text-center py-10 text-muted-foreground"
                    >
                      No receivers found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredReceivers.map((receiver, index) => (
                    <TableRow
                      key={receiver.receiver_id || receiver.id || receiver._id}
                    >
                      <TableCell className="font-medium text-muted-foreground">
                        {index + 1}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="p-1.5 rounded-lg bg-primary/10">
                            <User className="h-4 w-4 text-primary" />
                          </div>
                          <span className="font-medium">{receiver.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>{receiver.contactNumber || "-"}</TableCell>
                      <TableCell>{receiver.location || "-"}</TableCell>
                      <TableCell>{receiver.designation || "-"}</TableCell>
                      <TableCell>{receiver.employeeId || "-"}</TableCell>
                      <TableCell>{receiver.gateNo || "-"}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Calendar className="h-3.5 w-3.5" />
                          {formatDateDisplay(receiver.addedDate)}
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        <Clock className="h-3.5 w-3.5 inline mr-1" />
                        {receiver.addedTime || "-"}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEditClick(receiver)}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-red-500 hover:bg-red-50"
                          onClick={() => {
                            setReceiverToDelete(receiver);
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
          {/* Pagination Controls */}
          {!loading && totalPages > 1 && (
            <div className="flex items-center justify-between mt-4 px-2">
              <p className="text-sm text-muted-foreground">
                Showing {indexOfFirstRecord + 1} to{" "}
                {Math.min(indexOfLastRecord, filteredReceivers.length)} of{" "}
                {filteredReceivers.length} entries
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
                  <ChevronLeft className="h-4 w-4 mr-1" /> Previous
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
                  Next <ChevronRight className="h-4 w-4 ml-1" />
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
              <strong>{receiverToDelete?.name}</strong>? This action cannot be
              undone.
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

export default Receivers;
