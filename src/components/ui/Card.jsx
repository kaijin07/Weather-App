import { cn } from "../../utils/cn";

export function Card({ className, children, ...props }) {
  return (
    <div
      className={cn(
        "bg-white/5 backdrop-blur-3xl border border-white/10 shadow-2xl rounded-3xl p-6 relative overflow-hidden",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
