"use client";

import * as React from "react";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className = "", type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={`flex h-10 w-full rounded-lg border border-[#C2C6D6] bg-white px-3 font-['Inter'] text-sm text-[#141B2B] placeholder:text-[#6B7280] outline-none focus:border-[#0058BE] focus:ring-1 focus:ring-[#0058BE] disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
