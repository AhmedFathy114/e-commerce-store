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
import { useCreateCustomer } from "@/features/customers/query/useCreateCustomer";
import { useUpdateCustomer } from "@/features/customers/query/useUpdateCustomer";
import type { Customer } from "@/types/customers";

interface CustomerFormProps {
  customer?: Customer | null;
  onSuccess: () => void;
}

function CustomerForm({ customer, onSuccess }: CustomerFormProps) {
  const isEditing = Boolean(customer);
  const { mutateAsync: addCustomer, isPending: isCreating } =
    useCreateCustomer();
  const { mutateAsync: editCustomer, isPending: isUpdating } =
    useUpdateCustomer();

  const [fullName, setFullName] = useState(customer?.full_name ?? "");
  const [phone, setPhone] = useState(customer?.phone ?? "");
  const [email, setEmail] = useState(customer?.email ?? "");
  const [address, setAddress] = useState(customer?.address ?? "");
  const [notes, setNotes] = useState(customer?.notes ?? "");
  const [isActive, setIsActive] = useState(customer?.is_active ?? true);
  const [errorMessage, setErrorMessage] = useState("");

  const isPending = isCreating || isUpdating;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMessage("");

    if (!fullName.trim()) {
      setErrorMessage("Customer name is required.");
      return;
    }

    try {
      if (isEditing && customer) {
        await editCustomer({
          id: customer.id,
          full_name: fullName,
          phone,
          email,
          address,
          notes,
          is_active: isActive,
        });
      } else {
        await addCustomer({
          full_name: fullName,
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
        err instanceof Error ? err.message : "Failed to save customer.",
      );
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="customer-name">Name *</Label>
          <Input
            id="customer-name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Omar Hassan"
            className="h-10"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="customer-phone">Phone</Label>
          <Input
            id="customer-phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+20 100 123 4567"
            className="h-10"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="customer-email">Email</Label>
          <Input
            id="customer-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="omar.hassan@example.com"
            className="h-10"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="customer-address">Address</Label>
          <Input
            id="customer-address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Cairo, Egypt"
            className="h-10"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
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
        <Label htmlFor="customer-notes">Notes</Label>
        <Textarea
          id="customer-notes"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Optional customer notes..."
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
            : "Save customer"}
      </Button>
    </form>
  );
}

export default CustomerForm;
