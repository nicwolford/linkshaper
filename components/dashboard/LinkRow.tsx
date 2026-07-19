"use client";

import { useState, useTransition } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { deleteLink, updateLink } from "@/app/(dashboard)/dashboard/actions";
import { PLATFORM_LABELS } from "./platform-labels";
import type { LinkRecord } from "./LinkList";

export function LinkRow({ link }: { link: LinkRecord }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: link.id,
  });
  const [isEditing, setIsEditing] = useState(false);
  const [url, setUrl] = useState(link.url);
  const [label, setLabel] = useState(link.label ?? "");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  function handleSave() {
    startTransition(async () => {
      await updateLink(link.id, { url, label });
      setIsEditing(false);
    });
  }

  function handleToggleActive(checked: boolean) {
    startTransition(async () => {
      await updateLink(link.id, { is_active: checked });
    });
  }

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteLink(link.id);
      if (!result?.error) setDeleteDialogOpen(false);
    });
  }

  const platformLabel = PLATFORM_LABELS[link.platform] ?? link.platform;

  return (
    <div ref={setNodeRef} style={style} className="flex items-center gap-3 rounded-lg border p-3">
      <button
        {...attributes}
        {...listeners}
        className="cursor-grab touch-none text-muted-foreground"
        aria-label="Drag to reorder"
        type="button"
      >
        <GripVertical className="h-4 w-4" />
      </button>

      {isEditing ? (
        <div className="flex flex-1 flex-col gap-2">
          <Input value={url} onChange={(event) => setUrl(event.target.value)} />
          <Input
            value={label}
            onChange={(event) => setLabel(event.target.value)}
            placeholder="Label"
          />
          <div className="flex gap-2">
            <Button size="sm" onClick={handleSave} disabled={isPending}>
              Save
            </Button>
            <Button size="sm" variant="outline" onClick={() => setIsEditing(false)}>
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex flex-1 flex-col overflow-hidden">
            <div className="flex items-center gap-2">
              <span className="rounded bg-muted px-1.5 py-0.5 text-xs font-medium">
                {platformLabel}
              </span>
              <span className="truncate font-medium">{link.label || platformLabel}</span>
            </div>
            <span className="truncate text-sm text-muted-foreground">{link.url}</span>
          </div>

          <span className="whitespace-nowrap text-sm text-muted-foreground">
            {link.click_count} clicks
          </span>

          <Switch
            checked={link.is_active}
            onCheckedChange={handleToggleActive}
            disabled={isPending}
            aria-label="Toggle link visibility"
          />

          <Button
            size="icon"
            variant="ghost"
            onClick={() => setIsEditing(true)}
            aria-label="Edit link"
          >
            <Pencil className="h-4 w-4" />
          </Button>

          <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <AlertDialogTrigger
              render={
                <Button size="icon" variant="ghost" aria-label="Delete link">
                  <Trash2 className="h-4 w-4" />
                </Button>
              }
            />
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete this link?</AlertDialogTitle>
                <AlertDialogDescription>
                  This can&apos;t be undone. The link will be permanently removed from your page.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </>
      )}
    </div>
  );
}
