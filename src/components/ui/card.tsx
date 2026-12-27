import * as React from "react";
import { cn } from "@/lib/utils/cn";
export const Card = ({ className, ...p }: React.ComponentProps<"div">) =>
  <div className={cn("rounded-card border border-line bg-surface p-5 shadow-[0_1px_3px_rgb(20_50_37/0.06)]", className)} {...p} />;
