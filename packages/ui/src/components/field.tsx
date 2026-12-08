"use client";
import { withRef } from "@geckolabs/elements/lib/with-ref";

import { useMemo } from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@geckolabs/elements/lib/utils";
import { Label } from "@geckolabs/elements/components/label";
import { Separator } from "@geckolabs/elements/components/separator";
import CircleAlert from "@hugeicons/core-free-icons/AlertCircleIcon";
import { HugeiconsIcon } from "@geckolabs/elements/lib/icon";

const FieldSet = /* @__PURE__ */ withRef(function FieldSet({
  className,
  ...props
}: React.ComponentProps<"fieldset">) {
  return (
    <fieldset
      data-slot="field-set"
      className={cn(
        "gap-4 has-[>[data-slot=checkbox-group]]:gap-3 has-[>[data-slot=radio-group]]:gap-3 flex flex-col",
        className,
      )}
      {...props}
    />
  );
});

const FieldLegend = /* @__PURE__ */ withRef(function FieldLegend({
  className,
  variant = "legend",
  ...props
}: React.ComponentProps<"legend"> & { variant?: "legend" | "label" }) {
  return (
    <legend
      data-slot="field-legend"
      data-variant={variant}
      className={cn(
        "mb-1.5 font-medium data-[variant=label]:text-sm data-[variant=legend]:text-base",
        className,
      )}
      {...props}
    />
  );
});

const FieldGroup = /* @__PURE__ */ withRef(function FieldGroup({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-group"
      className={cn(
        "gap-5 data-[slot=checkbox-group]:gap-3 *:data-[slot=field-group]:gap-4 group/field-group @container/field-group flex w-full flex-col",
        className,
      )}
      {...props}
    />
  );
});

const fieldVariants = cva(
  "data-[invalid=true]:text-destructive gap-1 has-[>[data-slot=checkbox]]:gap-2 has-[>[data-slot=radio-group-item]]:gap-2 group/field flex w-full",
  {
    variants: {
      orientation: {
        vertical: "flex-col *:w-full [&>.sr-only]:w-auto",
        horizontal:
          "flex-row items-center has-[>[data-slot=field-content]]:items-start *:data-[slot=field-label]:flex-auto",
        responsive:
          "flex-col *:w-full @md/field-group:flex-row @md/field-group:items-center @md/field-group:*:w-auto @md/field-group:has-[>[data-slot=field-content]]:items-start @md/field-group:*:data-[slot=field-label]:flex-auto [&>.sr-only]:w-auto",
      },
    },
    defaultVariants: {
      orientation: "vertical",
    },
  },
);

const Field = /* @__PURE__ */ withRef(function Field({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof fieldVariants>) {
  return (
    <div
      role="group"
      data-slot="field"
      data-orientation={orientation}
      className={cn(fieldVariants({ orientation }), className)}
      {...props}
    />
  );
});

const FieldContent = /* @__PURE__ */ withRef(function FieldContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-content"
      className={cn(
        "gap-0.5 group/field-content flex flex-1 flex-col leading-snug",
        "has-data-[slot=field-error]:has-data-[slot=checkbox]:gap-1.5",
        "has-data-[slot=field-error]:has-data-[slot=radio-group-item]:gap-1.5",
        "has-data-[slot=field-error]:has-data-[slot=switch]:gap-1.5",
        "has-data-[slot=switch]:has-data-[slot=field-label]:flex-row has-data-[slot=switch]:has-data-[slot=field-label]:flex-wrap",
        "has-data-[slot=switch]:has-data-[slot=field-label]:items-center has-data-[slot=switch]:has-data-[slot=field-label]:gap-x-1 has-data-[slot=switch]:has-data-[slot=field-label]:gap-y-1.5",
        "has-data-[slot=switch]:has-data-[slot=field-error]:*:data-[slot=field-error]:w-full has-data-[slot=switch]:has-data-[slot=field-error]:*:data-[slot=field-error]:basis-full",
        className,
      )}
      {...props}
    />
  );
});

const FieldLabel = /* @__PURE__ */ withRef(function FieldLabel({
  className,
  ...props
}: React.ComponentProps<typeof Label>) {
  return (
    <Label
      data-slot="field-label"
      className={cn(
        "has-data-checked:bg-primary/5 has-data-checked:border-primary/30 dark:has-data-checked:border-primary/20 dark:has-data-checked:bg-primary/10 gap-1 has-[>[data-slot=field]]:rounded-lg has-[>[data-slot=field]]:border *:data-[slot=field]:p-2.5 group/field-label peer/field-label flex w-fit leading-snug",
        "has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col",
        "group-data-[disabled=true]/field:cursor-not-allowed group-data-[disabled=true]/field:opacity-50",
        className,
      )}
      {...props}
    />
  );
});

const FieldTitle = /* @__PURE__ */ withRef(function FieldTitle({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-label"
      className={cn(
        "gap-1 text-sm font-medium flex w-fit items-center leading-snug",
        className,
      )}
      {...props}
    />
  );
});

const FieldDescription = /* @__PURE__ */ withRef(function FieldDescription({
  as: Component = "p",
  className,
  ...props
}: React.ComponentProps<"p"> & { as?: "p" | "div" }) {
  return (
    <Component
      data-slot="field-description"
      className={cn(
        "text-muted-foreground text-left text-2xs [[data-variant=legend]+&]:-mt-1.5 leading-normal font-normal group-has-data-horizontal/field:text-balance",
        "last:mt-0",
        Component === "div"
          ? "[&_a]:underline [&_a]:underline-offset-4 [&_a:hover]:text-primary"
          : "[&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary",
        className,
      )}
      {...props}
    />
  );
});

const FieldSeparator = /* @__PURE__ */ withRef(function FieldSeparator({
  children,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  children?: React.ReactNode;
}) {
  return (
    <div
      data-slot="field-separator"
      data-content={!!children}
      className={cn(
        "-my-2 h-5 text-sm group-data-[variant=outline]/field-group:-mb-2 relative",
        className,
      )}
      {...props}
    >
      <Separator className="absolute inset-0 top-1/2" />
      {children && (
        <span
          className="text-muted-foreground px-2 relative mx-auto block w-fit bg-background"
          data-slot="field-separator-content"
        >
          {children}
        </span>
      )}
    </div>
  );
});

const FieldError = /* @__PURE__ */ withRef(function FieldError({
  className,
  children,
  errors,
  ...props
}: React.ComponentProps<"div"> & {
  errors?: Array<{ message?: string } | undefined>;
}) {
  const content = useMemo(() => {
    if (children) {
      return children;
    }

    if (!errors?.length) {
      return null;
    }

    const uniqueErrors = [
      ...new Map(errors.map((error) => [error?.message, error])).values(),
    ];

    if (uniqueErrors?.length == 1) {
      return uniqueErrors[0]?.message;
    }

    return (
      <ul className="ml-4 flex list-disc flex-col gap-1">
        {uniqueErrors.map(
          (error, index) =>
            error?.message && <li key={index}>{error.message}</li>,
        )}
      </ul>
    );
  }, [children, errors]);

  if (!content) {
    return null;
  }

  return (
    <div
      role="alert"
      data-slot="field-error"
      className={cn(
        "bg-destructive-muted text-destructive-muted-foreground text-2xs font-normal px-2 py-1.5 rounded-xs flex items-center gap-1.5 [&_svg]:shrink-0 [&_svg]:size-3",
        className,
      )}
      {...props}
    >
      <HugeiconsIcon
        icon={CircleAlert}
        aria-hidden
        className="size-4 shrink-0"
      />
      <span className="min-w-0">{content}</span>
    </div>
  );
});

export {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldContent,
  FieldTitle,
};
