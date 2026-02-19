import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";

import { cn } from "@/shared/shadcn/lib/utils";

const HoverContext = React.createContext<{
  onEnter: () => void;
  onLeave: () => void;
} | null>(null);

function Popover({
  openOnHover,
  openDelay = 200,
  closeDelay = 300,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Root> & {
  openOnHover?: boolean;
  openDelay?: number;
  closeDelay?: number;
}) {
  const [hoverOpen, setHoverOpen] = React.useState(false);
  const timerRef = React.useRef<ReturnType<typeof setTimeout>>(undefined);

  if (!openOnHover) {
    return <PopoverPrimitive.Root data-slot="popover" {...props} />;
  }

  const onEnter = () => {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setHoverOpen(true), openDelay);
  };
  const onLeave = () => {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setHoverOpen(false), closeDelay);
  };

  return (
    <HoverContext.Provider value={{ onEnter, onLeave }}>
      <PopoverPrimitive.Root
        data-slot="popover"
        {...props}
        open={hoverOpen}
        onOpenChange={setHoverOpen}
      >
        <div onMouseEnter={onEnter} onMouseLeave={onLeave}>
          {props.children}
        </div>
      </PopoverPrimitive.Root>
    </HoverContext.Provider>
  );
}

function PopoverTrigger({
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Trigger>) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />;
}

function PopoverContent({
  className,
  align = "center",
  sideOffset = 4,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Content>) {
  const hover = React.useContext(HoverContext);

  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        {...props}
        align={align}
        sideOffset={sideOffset}
        onMouseEnter={hover ? hover.onEnter : props.onMouseEnter}
        onMouseLeave={hover ? hover.onLeave : props.onMouseLeave}
        onOpenAutoFocus={(e) => {
          if (hover) e.preventDefault();
          props.onOpenAutoFocus?.(e);
        }}
        onCloseAutoFocus={(e) => {
          if (hover) e.preventDefault();
          props.onCloseAutoFocus?.(e);
        }}
        className={cn(
          "bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 w-72 origin-(--radix-popover-content-transform-origin) rounded-md border p-4 shadow-md outline-hidden",
          className
        )}
      />
    </PopoverPrimitive.Portal>
  );
}

function PopoverAnchor({
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Anchor>) {
  return <PopoverPrimitive.Anchor data-slot="popover-anchor" {...props} />;
}

export { Popover, PopoverTrigger, PopoverContent, PopoverAnchor };
