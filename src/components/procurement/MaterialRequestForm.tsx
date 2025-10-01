'use client';

import { useState } from 'react';
import { procurementService } from '@/shared/services/procurement.service';
import { CreateMaterialRequestDto, Ticket } from '@/shared/types';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus } from 'lucide-react';

interface MaterialRequestFormProps {
  ticket?: Ticket;
  onSuccess?: () => void;
}

export default function MaterialRequestForm({ ticket, onSuccess }: MaterialRequestFormProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<CreateMaterialRequestDto>({
    ticketId: ticket?.id || '',
    materialName: '',
    description: '',
    quantity: 1,
    unit: 'pcs',
    unitPrice: undefined,
    supplier: '',
    estimatedDeliveryDate: undefined,
    notes: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.ticketId) return;

    try {
      setLoading(true);
      await procurementService.createMaterialRequest(formData);
      setFormData({
        ticketId: ticket?.id || '',
        materialName: '',
        description: '',
        quantity: 1,
        unit: 'pcs',
        unitPrice: undefined,
        supplier: '',
        estimatedDeliveryDate: undefined,
        notes: '',
      });
      setOpen(false);
      onSuccess?.();
    } catch (error) {
      console.error('Failed to create material request:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateForm = (field: keyof CreateMaterialRequestDto, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          New Material Request
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Create Material Request</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="materialName">Material Name *</Label>
              <Input
                id="materialName"
                value={formData.materialName}
                onChange={(e) => updateForm('materialName', e.target.value)}
                required
                placeholder="Enter material name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="supplier">Supplier</Label>
              <Input
                id="supplier"
                value={formData.supplier}
                onChange={(e) => updateForm('supplier', e.target.value)}
                placeholder="Supplier name (optional)"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => updateForm('description', e.target.value)}
              required
              placeholder="Describe the material and its purpose"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity *</Label>
              <Input
                id="quantity"
                type="number"
                min="1"
                value={formData.quantity}
                onChange={(e) => updateForm('quantity', parseInt(e.target.value) || 1)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="unit">Unit *</Label>
              <Select value={formData.unit} onValueChange={(value) => updateForm('unit', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pcs">Pieces</SelectItem>
                  <SelectItem value="kg">Kilograms</SelectItem>
                  <SelectItem value="lbs">Pounds</SelectItem>
                  <SelectItem value="m">Meters</SelectItem>
                  <SelectItem value="ft">Feet</SelectItem>
                  <SelectItem value="L">Liters</SelectItem>
                  <SelectItem value="gal">Gallons</SelectItem>
                  <SelectItem value="box">Boxes</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="unitPrice">Unit Price ($)</Label>
              <Input
                id="unitPrice"
                type="number"
                step="0.01"
                min="0"
                value={formData.unitPrice || ''}
                onChange={(e) => updateForm('unitPrice', parseFloat(e.target.value) || undefined)}
                placeholder="0.00"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="estimatedDeliveryDate">Estimated Delivery Date</Label>
            <Input
              id="estimatedDeliveryDate"
              type="date"
              value={formData.estimatedDeliveryDate || ''}
              onChange={(e) => updateForm('estimatedDeliveryDate', e.target.value || undefined)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Additional Notes</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => updateForm('notes', e.target.value)}
              placeholder="Any additional information or special requirements"
              rows={2}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading || !formData.materialName || !formData.description}>
              {loading ? 'Creating...' : 'Create Request'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}