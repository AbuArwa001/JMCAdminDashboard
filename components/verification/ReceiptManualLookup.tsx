"use client";

import { useState } from "react";
import { Search, Loader2 } from "lucide-react";

interface Props {
  isLoading: boolean;
  onSearch: (ref: string) => void;
}

export function ReceiptManualLookup({ isLoading, onSearch }: Props) {
  const [inputVal, setInputVal] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputVal.trim()) onSearch(inputVal.trim());
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2 max-w-xl mx-auto">
      <div className="relative flex-1">
        <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          placeholder="Paste Reference, M-Pesa Code, or Transaction ID..."
          className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-xs font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
        />
      </div>
      <button
        type="submit"
        disabled={isLoading || !inputVal.trim()}
        className="btn-primary justify-center px-6 disabled:opacity-50"
      >
        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Verify Receipt"}
      </button>
    </form>
  );
}
