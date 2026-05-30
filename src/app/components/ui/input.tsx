import { forwardRef, InputHTMLAttributes, ReactNode } from "react";
import { AlertCircle } from "lucide-react";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: ReactNode;
  iconPosition?: "left" | "right";
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, icon, iconPosition = "left", className = "", ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm mb-1.5 text-slate-700">
            {label}
          </label>
        )}
        <div className="relative">
          {icon && iconPosition === "left" && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
              {icon}
            </div>
          )}
          <input
            ref={ref}
            className={`
              w-full h-10 px-3 rounded-lg border bg-white
              text-slate-900 placeholder:text-slate-400
              transition-colors
              ${icon && iconPosition === "left" ? "pl-10" : ""}
              ${icon && iconPosition === "right" ? "pr-10" : ""}
              ${error 
                ? "border-red-600 focus:border-red-600 focus:ring-2 focus:ring-red-600/20" 
                : "border-slate-200 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
              }
              ${props.disabled ? "opacity-40 cursor-not-allowed bg-slate-50" : ""}
              ${className}
            `}
            {...props}
          />
          {icon && iconPosition === "right" && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
              {icon}
            </div>
          )}
        </div>
        {error && (
          <div className="flex items-center gap-1 mt-1 text-xs text-red-600">
            <AlertCircle className="size-3" />
            <span>{error}</span>
          </div>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
