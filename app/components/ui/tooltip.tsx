import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import { cn } from "~/lib/utils";

export function Tooltip(props: TooltipPrimitive.Root.Props): React.JSX.Element {
  return <TooltipPrimitive.Root {...props} />;
}

export function TooltipProvider(props: TooltipPrimitive.Provider.Props): React.JSX.Element {
  return <TooltipPrimitive.Provider {...props} />;
}

export function TooltipTrigger({ className, ...props }: TooltipPrimitive.Trigger.Props): React.JSX.Element {
  return (
    <TooltipPrimitive.Trigger
      data-slot="tooltip-trigger"
      type="button"
      className={cn("outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}
      {...props}
    />
  );
}

export function TooltipContent({ className, ...props }: TooltipPrimitive.Popup.Props): React.JSX.Element {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner side="top" sideOffset={8}>
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          className={cn("z-50 max-w-64 border border-border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-lg", className)}
          {...props}
        />
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  );
}