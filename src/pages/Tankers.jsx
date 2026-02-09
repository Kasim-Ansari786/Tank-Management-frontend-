import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, Gauge,ChevronLeft, ChevronRight  } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { toast } from 'react-hot-toast';
import { addTankers, fetchTankers, updateTanker, deleteTanker } from '../../api';

const Tankers = () => {
  const [tankers, setTankers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tankerToDelete, setTankerToDelete] = useState(null);

  const [newTanker, setNewTanker] = useState({ 
    tankernumber: '', 
    capacity: '', 
    ownername: ''
  });
  const [editTanker, setEditTanker] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    loadTankers();
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    try {
      const date = new Date(dateString);
      return new Intl.DateTimeFormat('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }).format(date);
    } catch (e) {
      return '-';
    }
  };

  const loadTankers = async () => {
    try {
      setLoading(true);
      const data = await fetchTankers();
      const tankList = data?.data || data; 
      setTankers(Array.isArray(tankList) ? tankList : []);
    } catch (error) {
      toast.error("Failed to load tankers");
    } finally {
      setLoading(false);
    }
  };

  const handleAddTanker = async () => {
    if (!newTanker.tankernumber || !newTanker.capacity) {
      toast.error("Tanker Number and Capacity are required");
      return;
    }
    try {
      await addTankers(newTanker);
      toast.success("Tanker added successfully");
      setIsAddDialogOpen(false);
      setNewTanker({ tankernumber: '', capacity: '', ownername: '' });
      loadTankers(); 
    } catch (error) {
      toast.error(error.response?.data?.error || "Server Error");
    }
  };

  const handleUpdateTanker = async () => {
    const id = editTanker?.tankerid;
    if (!id) return;
    try {
      await updateTanker(id, editTanker);
      toast.success("Tanker updated");
      setIsEditDialogOpen(false);
      loadTankers();
    } catch (error) {
      toast.error("Update failed");
    }
  };

  const handleConfirmDelete = async () => {
    if (!tankerToDelete) return;
    try {
      const id = tankerToDelete.tankerid || tankerToDelete.id || tankerToDelete._id;
      if (!id) {
        toast.error('Could not determine tanker id to delete');
        setIsModalOpen(false);
        setTankerToDelete(null);
        return;
      }
      await deleteTanker(id);
      toast.success("Tanker removed successfully");
      loadTankers();
    } catch (error) {
      console.error('Delete tanker error:', error.response?.data || error.message || error);
      toast.error("Delete failed. Please try again.");
    } finally {
      setIsModalOpen(false);
      setTankerToDelete(null);
    }
  };

  const filteredTankers = tankers.filter((t) =>
    t.tankernumber?.toLowerCase().includes(search.toLowerCase()) ||
    t.ownername?.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.ceil(filteredTankers.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredTankers.slice(indexOfFirstItem, indexOfLastItem);

  return (
    <div className="space-y-6 p-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">Tanker Management</h1>
          <p className="text-muted-foreground">Manage your water tanker fleet</p>
        </div>
        
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700" variant="water">
              <Plus className="h-4 w-4 mr-2" /> Add Tanker
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add New Tanker</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Tanker Number</Label>
                <Input 
                  placeholder="TN-01-AB-1234" 
                  value={newTanker.tankernumber} 
                  onChange={e => setNewTanker({...newTanker, tankernumber: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>Capacity (Liters)</Label>
                <Input 
                  placeholder="5000"
                  type="number"
                  value={newTanker.capacity} 
                  onChange={e => setNewTanker({...newTanker, capacity: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>Owner Name</Label>
                <Input 
                  placeholder="Enter owner name"
                  value={newTanker.ownername} 
                  onChange={e => setNewTanker({...newTanker, ownername: e.target.value})}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleAddTanker}>Save Tanker</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Tanker</DialogTitle></DialogHeader>
          {editTanker && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Tanker Number</Label>
                <Input 
                  value={editTanker.tankernumber} 
                  onChange={e => setEditTanker({...editTanker, tankernumber: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>Capacity</Label>
                <Input 
                  value={editTanker.capacity} 
                  onChange={e => setEditTanker({...editTanker, capacity: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>Owner Name</Label>
                <Input 
                  value={editTanker.ownername} 
                  onChange={e => setEditTanker({...editTanker, ownername: e.target.value})}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleUpdateTanker}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Card>
        <CardHeader>
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search by number or owner..." 
              className="pl-10" 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
            />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[80px]">Sl No.</TableHead>
                <TableHead>Tanker No.</TableHead>
                <TableHead>Capacity</TableHead>
                <TableHead>Supplier/Vendor</TableHead>
                <TableHead>Added Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={6} className="text-center">Loading...</TableCell></TableRow>
              ) : filteredTankers.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground">No tankers found.</TableCell></TableRow>
              ) : filteredTankers.map((tanker, index) => (
                <TableRow key={tanker.tankerid}>
                  <TableCell className="font-medium text-muted-foreground">{index + 1}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-lg bg-primary/10">
                        <Gauge className="h-4 w-4 text-primary" />
                      </div>
                      <span className="font-semibold">{tanker.tankernumber}</span>
                    </div>
                  </TableCell>
                  <TableCell>{tanker.capacity} Ltrs</TableCell>
                  <TableCell>{tanker.ownername || '-'}</TableCell>
                  <TableCell>{formatDate(tanker.addeddate)}</TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button variant="ghost" size="icon" onClick={() => { setEditTanker(tanker); setIsEditDialogOpen(true); }}>
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-red-500" onClick={() => { setTankerToDelete(tanker); setIsModalOpen(true); }}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="flex items-center justify-between mt-4">
            <p className="text-sm text-muted-foreground">
              Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, filteredTankers.length)} of {filteredTankers.length}
            </p>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                disabled={currentPage === 1} 
                onClick={() => setCurrentPage(prev => prev - 1)}
              >
                <ChevronLeft className="h-4 w-4" /> Previous
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                disabled={currentPage === totalPages || totalPages === 0} 
                onClick={() => setCurrentPage(prev => prev + 1)}
              >
                Next <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl max-w-sm w-full">
            <h3 className="text-lg font-bold mb-2">Confirm Delete</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this tanker? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button variant="destructive" className="bg-red-600 hover:bg-red-700 text-white" onClick={handleConfirmDelete}>Delete Tanker</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tankers;