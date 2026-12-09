import { useState, type FormEvent } from "react";
import Modal from "@/components/shared/Modal";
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
import { useCreateCategory } from "@/features/categories/query/useCreateCategory";
import { useUpdateCategory } from "@/features/categories/query/useUpdateCategory";
import type { Category } from "@/types/categories";

interface CategoryFormProps {
  category?: Category | null;
  onSuccess: () => void;
}

function CategoryForm({ category, onSuccess }: CategoryFormProps) {
  const isEditing = Boolean(category);

  const { mutateAsync: addCategory, isPending: isCreating } =
    useCreateCategory();
  const { mutateAsync: editCategory, isPending: isUpdating } =
    useUpdateCategory();

  const [name, setName] = useState(category?.name ?? "");
  const [slug, setSlug] = useState(category?.slug ?? "");
  const [isActive, setIsActive] = useState(category?.is_active ?? true);
  const [description, setDescription] = useState(category?.description ?? "");
  const [errorMessage, setErrorMessage] = useState("");

  const isPending = isCreating || isUpdating;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage("");

    if (!name.trim() || !slug.trim()) {
      setErrorMessage("Category name and slug are required.");
      return;
    }

    try {
      if (isEditing && category) {
        await editCategory({
          id: category.id,
          name,
          slug,
          description,
          is_active: isActive,
        });
      } else {
        await addCategory({
          name,
          slug,
          description,
          is_active: isActive,
        });
      }
      onSuccess();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to save.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {errorMessage && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
          {errorMessage}
        </p>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="category-name">Category name</Label>
          <Input
            id="category-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Men's clothing"
            className="h-9"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="category-slug">Slug</Label>
          <Input
            id="category-slug"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="men"
            className="h-9"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Status</Label>
        <Select
          value={isActive ? "active" : "inactive"}
          onValueChange={(value) => setIsActive(value !== "inactive")}
        >
          <SelectTrigger className="h-9 w-full">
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

      <div className="space-y-1.5">
        <Label htmlFor="category-description">Description</Label>
        <Textarea
          id="category-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional category description..."
          rows={3}
        />
      </div>

      <Modal.Footer>
        <Modal.Close render={<Button type="button" variant="outline" />}>
          Cancel
        </Modal.Close>
        <Button
          type="submit"
          disabled={isPending}
          className="bg-indigo-600 text-white hover:bg-indigo-700"
        >
          {isPending
            ? "Saving..."
            : isEditing
              ? "Save changes"
              : "Create category"}
        </Button>
      </Modal.Footer>
    </form>
  );
}

export default CategoryForm;
