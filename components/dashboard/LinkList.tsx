"use client";

import { useEffect, useState } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, arrayMove, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { LinkForm } from "./LinkForm";
import { LinkRow } from "./LinkRow";
import { reorderLinks } from "@/app/(dashboard)/dashboard/actions";
import { canAddLink, remainingLinks } from "@/lib/utils/link-limits";

export type LinkRecord = {
  id: string;
  url: string;
  label: string | null;
  platform: string;
  position: number;
  is_active: boolean;
  click_count: number;
};

export function LinkList({
  initialLinks,
  linkLimit,
}: {
  initialLinks: LinkRecord[];
  linkLimit: number | null;
}) {
  const [links, setLinks] = useState(initialLinks);

  useEffect(() => {
    setLinks(initialLinks);
  }, [initialLinks]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  const remaining = remainingLinks(linkLimit, links.length);
  const atLimit = !canAddLink(linkLimit, links.length);

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    setLinks((current) => {
      const oldIndex = current.findIndex((link) => link.id === active.id);
      const newIndex = current.findIndex((link) => link.id === over.id);
      const reordered = arrayMove(current, oldIndex, newIndex);
      reorderLinks(reordered.map((link) => link.id));
      return reordered;
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>
          {links.length} link{links.length === 1 ? "" : "s"}
        </span>
        {remaining !== null && <span>{remaining} remaining</span>}
      </div>

      <LinkForm disabled={atLimit} />
      {atLimit && (
        <p className="text-sm text-muted-foreground">
          You&apos;ve reached your 10-link limit. Upgrade to add more.
        </p>
      )}

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext
          items={links.map((link) => link.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="flex flex-col gap-2">
            {links.map((link) => (
              <LinkRow key={link.id} link={link} />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}
