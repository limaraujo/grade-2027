import React from "react";
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";

export const Tooltip = TooltipPrimitive.Root;
export const TooltipTrigger = TooltipPrimitive.Trigger;

export function TooltipContent({ children }) {
  return <TooltipPrimitive.Portal>
    <TooltipPrimitive.Positioner sideOffset={8} className="tw-z-50">
      <TooltipPrimitive.Popup className="tw-max-w-72 tw-rounded-lg tw-border tw-border-slate-200 tw-bg-white tw-px-3 tw-py-2 tw-text-sm tw-leading-relaxed tw-text-white tw-shadow-lg">
        {children}
      </TooltipPrimitive.Popup>
    </TooltipPrimitive.Positioner>
  </TooltipPrimitive.Portal>;
}
