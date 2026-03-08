import { Outlet } from 'react-router-dom';
import { useAuthenticator } from '@aws-amplify/ui-react';
import { LogOut } from 'lucide-react';
import { Sidebar } from './Sidebar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

function UserAvatar({ email }: { email: string }) {
  const initials = email.slice(0, 2).toUpperCase();
  return (
    <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
      <span className="text-xs font-semibold text-primary">{initials}</span>
    </div>
  );
}

export function AppLayout() {
  const { user, signOut } = useAuthenticator((ctx) => [ctx.user]);
  const email = user?.signInDetails?.loginId ?? 'Student';

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-14 bg-card border-b border-border flex items-center justify-end px-6 shadow-sm sticky top-0 z-10">
          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-2.5 outline-none group">
              <UserAvatar email={email} />
              <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors max-w-[180px] truncate">
                {email}
              </span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuItem onClick={signOut} className="text-red-600 gap-2 cursor-pointer">
                <LogOut className="w-4 h-4" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <main className="flex-1 overflow-y-auto p-6 max-w-5xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
