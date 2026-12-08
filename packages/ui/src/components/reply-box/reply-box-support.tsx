import type * as React from "react";
import AttachmentIcon from "@hugeicons/core-free-icons/AttachmentIcon";
import XIcon from "@hugeicons/core-free-icons/XIcon";

import { Button } from "@geckolabs/elements/components/button";
import { HugeiconsIcon } from "@geckolabs/elements/lib/icon";
import { cn } from "@geckolabs/elements/lib/utils";
import { withRef } from "@geckolabs/elements/lib/with-ref";

export const ReplyBoxDetails = /* @__PURE__ */ withRef(
  function ReplyBoxDetails({
    className,
    ...props
  }: React.ComponentProps<"div">) {
    return (
      <div
        data-slot="reply-box-details"
        className={cn("px-3 py-2 text-sm", className)}
        {...props}
      />
    );
  },
);

export const ReplyBoxAttachments = /* @__PURE__ */ withRef(
  function ReplyBoxAttachments({
    className,
    ...props
  }: React.ComponentProps<"ul">) {
    return (
      <ul
        data-slot="reply-box-attachments"
        className={cn("flex flex-wrap gap-2 px-3 py-2", className)}
        {...props}
      />
    );
  },
);

export function ReplyBoxAttachment({
  name,
  previewSrc,
  onRemove,
  removeLabel = `Remove ${name}`,
}: {
  name: string;
  previewSrc?: string;
  onRemove?: () => void;
  removeLabel?: string;
}) {
  return (
    <li
      data-slot="reply-box-attachment"
      className="flex min-w-0 max-w-full items-center gap-2 rounded-md border border-border bg-background px-2 py-1 text-sm"
    >
      {previewSrc ? (
        <img
          src={previewSrc}
          alt=""
          className="size-7 shrink-0 rounded object-cover"
        />
      ) : (
        <HugeiconsIcon
          icon={AttachmentIcon}
          className="size-4 shrink-0"
          aria-hidden="true"
        />
      )}
      <span className="truncate" title={name}>
        {name}
      </span>
      {onRemove && (
        <Button
          type="button"
          size="icon-xs"
          variant="ghost"
          aria-label={removeLabel}
          onClick={onRemove}
        >
          <HugeiconsIcon icon={XIcon} aria-hidden="true" />
        </Button>
      )}
    </li>
  );
}
