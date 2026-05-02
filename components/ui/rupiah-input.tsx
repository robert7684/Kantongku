"use client";

import * as React from "react";
import { Input } from "./input";
import { parseRupiah } from "@/lib/utils";

interface RupiahInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> {
  value: number;
  onChange: (value: number) => void;
}

export function RupiahInput({ value, onChange, ...props }: RupiahInputProps) {
  const display = value > 0 ? value.toLocaleString("id-ID") : "";
  return (
    <div className="relative">
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">
        Rp
      </span>
      <Input
        inputMode="numeric"
        className="pl-9"
        value={display}
        onChange={(e) => onChange(parseRupiah(e.target.value))}
        placeholder="0"
        {...props}
      />
    </div>
  );
}
