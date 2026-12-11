import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useCreateSupplier } from "@/features/suppliers/query/useCreateSupplier";
import { useUpdateSupplier } from "@/features/suppliers/query/useUpdateSupplier";
import type { Supplier } from "@/types/suppliers";

interface SupplierFormProps {
  supplier?: Supplier | null;
  onSuccess: () => void;
}

function SupplierForm({ supplier, onSuccess }: SupplierFormProps) {
  const isEditing = Boolean(supplier);
  const { mutateAsync: addSupplier, isPending: isCreating } =
    useCreateSupplier();
  const { mutateAsync: editSupplier, isPending: isUpdating } =
    useUpdateSupplier();

  const [name, setName] = useState(supplier?.name ?? "");
  const [companyName, setCompanyName] = useState(supplier?.company_name ?? "");
  const [phone, setPhone] = useState(supplier?.phone ?? "");
  const [email, setEmail] = useState(supplier?.email ?? "");
  const [address, setAddress] = useState(supplier?.address ?? "");
  const [notes, setNotes] = useState(supplier?.notes ?? "");
  const [isActive, setIsActive] = useState(supplier?.is_active ?? true);
  const [errorMessage, setErrorMessage] = useState("");

  const isPending = isCreating || isUpdating;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMessage("");

    if (!name.trim()) {
      setErrorMessage("Supplier name is required.");
      return;
    }

    try {
      if (isEditing && supplier) {
        await editSupplier({
          id: supplier.id,
          name,
          company_name: companyName,
          phone,
          email,
          address,
          notes,
          is_active: isActive,
        });
      } else {
        await addSupplier({
          name,
          company_name: companyName,
          phone,
          email,
          address,
          notes,
          is_active: isActive,
        });
      }
      onSuccess();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to save supplier.",
      );
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="supplier-name">Name *</Label>
          <Input
            id="supplier-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Mohammed Textile Supplies"
            className="h-10"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="supplier-company">Company</Label>
          <Input
            id="supplier-company"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="Mohammed Textile Co."
            className="h-10"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="supplier-phone">Phone</Label>
          <Input
            id="supplier-phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+20 100 123 4567"
            className="h-10"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="supplier-email">Email</Label>
          <Input
            id="supplier-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="supplier@example.com"
            className="h-10"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="supplier-address">Address</Label>
          <Input
            id="supplier-address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Cairo, Egypt"
            className="h-10"
          />
        </div>

        <div className="space-y-1.5">
          <Label>Status</Label>
          <Select
            value={isActive ? "active" : "inactive"}
            onValueChange={(value) => setIsActive(value !== "inactive")}
          >
            <SelectTrigger className="h-10 w-full">
              <SelectValue>
                {(val: string | null) =>
                  val === "inactive" ? "Inactive" : "Active"
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="supplier-notes">Notes</Label>
        <Textarea
          id="supplier-notes"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Optional supplier notes..."
        />
      </div>

      {errorMessage && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
          {errorMessage}
        </p>
      )}

      <Button
        type="submit"
        disabled={isPending}
        className="h-10 w-full rounded-lg bg-indigo-600 text-sm font-semibold text-white hover:bg-indigo-700"
      >
        {isPending
          ? "Saving..."
          : isEditing
            ? "Save changes"
            : "Save supplier"}
      </Button>
    </form>
  );
}

export default SupplierForm;
