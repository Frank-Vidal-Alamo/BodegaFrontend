import React, { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant = "primary" | "success" | "danger" | "secondary" | "ghost" | "outline" | "disabled";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  iconPosition?: "left" | "right";
}

export const Button = React.forwardRef(function Button(
  props: ButtonProps,
  ref: React.ForwardedRef<HTMLButtonElement>
) {
  const {
    variant = "primary",
    size = "md",
    icon,
    iconPosition = "left",
    children,
    className = "",
    disabled,
    ...rest
  } = props;
  const actualVariant = disabled ? "disabled" : variant;

  const variantClasses = {
    primary: "bg-blue-600 text-white hover:bg-blue-700",
    success: "bg-emerald-600 text-white hover:bg-emerald-700",
    danger: "bg-red-600 text-white hover:bg-red-700",
    secondary: "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50",
    ghost: "bg-transparent text-blue-600 hover:bg-blue-50",
    outline: "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50",
    disabled: "bg-slate-200 text-slate-400 cursor-not-allowed",
  };

  const sizeClasses = {
    sm: "h-8 px-3 text-sm",
    md: "h-10 px-4",
    lg: "h-12 px-6",
  };

  return (
    <button
      ref={ref}
      disabled={disabled}
      className={`
        inline-flex items-center justify-center gap-2 rounded-lg
        font-medium transition-colors
        ${variantClasses[actualVariant]}
        ${sizeClasses[size]}
        ${className}
      `}
      {...rest}
    >
      {icon && iconPosition === "left" && icon}
      {children}
      {icon && iconPosition === "right" && icon}
    </button>
    );
  });
