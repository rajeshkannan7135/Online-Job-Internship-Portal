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
    <div className="w-full min-h-[calc(100vh-4rem)] flex flex-col lg:flex-row bg-[#F8FAFC]">
      {/* Left-Side Vertical Sidebar */}
      <aside className="w-full lg:w-64 lg:shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] flex flex-col">
        <div className="px-5 py-4 lg:py-6 border-b border-slate-100">
          <p className="text-xs font-semibold text-[#008BDC] mb-1">{roleLabel}</p>
          <p className="font-display text-base font-bold text-[#0F172A] truncate">{accountName}</p>
          {accountSub && <p className="text-xs text-slate-500 truncate mt-0.5">{accountSub}</p>}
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
                className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer text-left lg:w-full ${
                  active
                    ? 'bg-[#008BDC] text-white shadow-sm'
                    : 'text-slate-600 hover:bg-[#EAF3FF] hover:text-[#004CA6]'
                }`}
              >
                <span className="inline-flex items-center gap-2.5 min-w-0">
                  <span className="shrink-0">{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`text-xs font-semibold tabular-nums ${
                      active ? 'text-[#DCEBFE]' : 'text-[#008BDC]'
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
