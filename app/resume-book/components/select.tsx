import { ChevronDown } from "lucide-react";

// Native select with our own arrow, so it sits clear of the right edge.
export function Select({ className = "", ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative min-w-0">
      <select {...props} className={`w-full min-w-0 appearance-none pl-3 pr-11 ${className}`} />
      <ChevronDown
        size={16}
        aria-hidden="true"
        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
      />
    </div>
  );
}
