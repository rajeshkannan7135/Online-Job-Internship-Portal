import React from 'react';
import { LogOut } from 'lucide-react';

export interface SidebarItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  badge?: number;
}

interface DashboardShellProps {
  roleLabel: string;
  accountName: string;
  accountSub?: string;
  items: SidebarItem[];
  activeId: string;
  onSelect: (id: string) => void;
  onLogout: () => void;
  footerAction?: React.ReactNode;
  children: React.ReactNode;
}

export function DashboardShell({
  roleLabel,
  accountName,
  accountSub,
  items,
  activeId,
  onSelect,
  onLogout,
  footerAction,
  children,
}: DashboardShellProps) {
  return (
    <div className="w-full min-h-[calc(100vh-4rem)] flex flex-col lg:flex-row bg-gradient-to-br from-[#F0F7FF] via-[#FAF8FF] to-[#EFFCF8]">
      {/* Left-Side Vertical Sidebar */}
      <aside className="w-full lg:w-64 lg:shrink-0 bg-gradient-to-b from-[#EFF6FF] via-white to-[#F0FDFA] border-b lg:border-b-0 lg:border-r border-sky-100 lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] flex flex-col shadow-xs">
        <div className="px-5 py-4 lg:py-6 bg-gradient-to-r from-[#0B3A7E] via-[#0070C9] to-[#00A8B5] text-white">
          <p className="text-xs font-semibold text-[#FACC15] mb-1">{roleLabel}</p>
          <p className="font-display text-base font-extrabold text-white truncate">{accountName}</p>
          {accountSub && <p className="text-xs text-sky-100/90 truncate mt-0.5">{accountSub}</p>}
        </div>

        {/* Navigation Links (horizontal scrollable on mobile, stacked vertical on desktop) */}
        <nav className="flex lg:flex-col gap-1 p-3 overflow-x-auto lg:overflow-y-auto lg:flex-1">
          {items.map((item) => {
            const active = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item.id)}
                className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer text-left lg:w-full ${
                  active
                    ? 'bg-gradient-to-r from-[#0070C9] to-[#00A8B5] text-white shadow-sm'
                    : 'text-slate-700 hover:bg-sky-50 hover:text-[#0B3A7E]'
                }`}
              >
                <span className="inline-flex items-center gap-2.5 min-w-0">
                  <span className="shrink-0">{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                      active ? 'bg-white/25 text-white' : 'bg-rose-500 text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:block p-4 border-t border-slate-100 space-y-2">
          {footerAction}
          <button
            type="button"
            onClick={onLogout}
            className="w-full inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-700 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 px-4 sm:px-6 lg:px-10 py-8 lg:py-10">
        <div className="flex justify-end mb-4 lg:hidden">
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-red-700 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
