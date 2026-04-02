
"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Search, PlusCircle, User, LogIn } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUser } from '@/firebase';

export function BottomNav() {
  const pathname = usePathname();
  const { user } = useUser();

  // Hide BottomNav on admin pages
  if (pathname.startsWith('/admin')) {
    return null;
  }

  const navItems = [
    { label: 'Início', href: '/', icon: Home },
    { label: 'Buscar', href: '/properties', icon: Search },
    { label: 'Vender', href: '/publish', icon: PlusCircle },
    user 
      ? { label: 'Conta', href: '/profile', icon: User }
      : { label: 'Entrar', href: '/login', icon: LogIn },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-background border-t pb-safe">
      <div className="flex justify-around items-center h-16">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          
          return (
            <Link 
              key={item.href} 
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center w-full h-full gap-1 transition-colors",
                isActive ? "text-primary" : "text-muted-foreground"
              )}
            >
              <Icon className={cn("h-5 w-5", isActive && "stroke-[2.5px]")} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
