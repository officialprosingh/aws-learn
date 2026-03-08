import { NavLink } from 'react-router-dom';
import { LayoutDashboard, BookOpen, BarChart2, GraduationCap } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/assignments', icon: BookOpen, label: 'Assignments' },
  { to: '/scores', icon: BarChart2, label: 'My Scores' },
];

export function Sidebar() {
  return (
    <aside className="w-56 h-screen shrink-0 bg-sidebar border-r border-sidebar-border flex flex-col py-6 px-3">
      <div className="flex items-center gap-2.5 px-3 mb-8">
        <div className="w-8 h-8 bg-sidebar-primary rounded-lg flex items-center justify-center shrink-0">
          <GraduationCap className="w-4 h-4 text-white" />
        </div>
        <div>
          <p className="text-sm font-semibold text-sidebar-foreground leading-none">AWS Learn</p>
          <p className="text-[11px] text-sidebar-foreground/50 mt-0.5">Student Portal</p>
        </div>
      </div>

      <nav className="flex flex-col gap-0.5">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
                isActive
                  ? 'bg-sidebar-primary text-white shadow-sm'
                  : 'text-sidebar-foreground/55 hover:text-sidebar-foreground hover:bg-sidebar-accent',
              )
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto px-3 pt-4 border-t border-sidebar-border/50">
        <p className="text-[10px] text-sidebar-foreground/30 uppercase tracking-widest font-semibold">
          AWS · AI · Cloud
        </p>
      </div>
    </aside>
  );
}
