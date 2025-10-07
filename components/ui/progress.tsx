"use client";

import * as React from "react";
import * as ProgressPrimitive from "@radix-ui/react-progress";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";

import { cn } from "./utils";

interface ProgressProps extends React.ComponentProps<typeof ProgressPrimitive.Root> {
  value?: number;
  showPercentage?: boolean;
  tooltipContent?: string;
}

function Progress({
  className,
  value = 0,
  showPercentage = false,
  tooltipContent,
  ...props
}: ProgressProps) {
  const percentage = Math.round(value);

  return (
    <div className="relative w-full">
      {showPercentage && (
        <div className="mb-1 text-right">
          <span className="text-xs text-muted-foreground">{percentage}%</span>
        </div>
      )}
      <TooltipPrimitive.Provider delayDuration={200}>
        <TooltipPrimitive.Root>
          <TooltipPrimitive.Trigger asChild>
            <div className="cursor-pointer">
              <ProgressPrimitive.Root
                data-slot="progress"
                className={cn(
                  "bg-gray-200 relative h-2 w-full overflow-hidden rounded-full",
                  className,
                )}
                {...props}
              >
                <ProgressPrimitive.Indicator
                  data-slot="progress-indicator"
                  className="h-full w-full flex-1 transition-all bg-[#FF8A4C]"
                  style={{
                    transform: `translateX(-${100 - value}%)`
                  }}
                />
              </ProgressPrimitive.Root>
            </div>
          </TooltipPrimitive.Trigger>
          {tooltipContent && (
            <TooltipPrimitive.Portal>
              <TooltipPrimitive.Content
                className="select-none rounded bg-white px-3 py-1.5 text-xs text-gray-900 shadow-lg border border-gray-200 animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2"
                sideOffset={8}
                side="top"
                align="end"
              >
                {tooltipContent}
                <TooltipPrimitive.Arrow className="fill-white stroke-gray-200" width={10} height={5} />
              </TooltipPrimitive.Content>
            </TooltipPrimitive.Portal>
          )}
        </TooltipPrimitive.Root>
      </TooltipPrimitive.Provider>
    </div>
  );
}

export { Progress };
