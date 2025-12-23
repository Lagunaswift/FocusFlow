
'use client';

import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { WeeklyPlannerStateProvider } from '@/components/app/weekly-planner-state-provider';
import { FirebaseProvider } from '@/components/providers/firebase-provider';
import { Sidebar, SidebarContent, SidebarInset, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { LayoutGrid, BarChart3, Sun, BrainCircuit, Zap, Sparkles, CalendarPlus, Settings, Coins } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import TodaysFocus from '@/components/app/todays-focus';
import { DailyCheckInDialog } from '@/components/app/daily-check-in-dialog';
import CoinRewardPopup from '@/components/app/coin-reward-popup';
import { useWeeklyPlanner } from '@/components/app/weekly-planner-state-provider';
import { UserMenu } from '@/components/auth/user-menu';
import { AuthGuard } from '@/components/auth/auth-guard';


function AppLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const { tamagotchiState } = useWeeklyPlanner();

    const pageTitles = {
        '/': 'Planner',
        '/dashboard': 'Dashboard',
        '/brain-dump': 'Brain Dump',
        '/settings': 'Settings',
    }

    const title = pageTitles[pathname] || 'Squirrel';

    // Check if we're on an auth page (don't show sidebar)
    const isAuthPage = pathname.startsWith('/login') ||
                       pathname.startsWith('/signup') ||
                       pathname.startsWith('/reset-password');

    if (isAuthPage) {
        return <>{children}</>;
    }

    return (
        <SidebarProvider>
            <Sidebar side="left" collapsible="icon" className="p-0">
                <SidebarContent className="p-2 flex flex-col gap-4">
                    {/* Pet Preview Header - Visible only when expanded */}
                    <div className="group-data-[state=collapsed]:hidden mb-2 p-3 rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-headline text-muted-foreground">Your Companion</span>
                            <div className="flex items-center gap-1 text-xs font-semibold text-primary">
                                <Coins className="h-3 w-3" />
                                <span>{tamagotchiState?.coins ?? 0}</span>
                            </div>
                        </div>
                    </div>
                    <SidebarMenu>
                        <SidebarMenuItem>
                        <SidebarMenuButton asChild isActive={pathname === '/'}>
                            <Link href="/">
                            <LayoutGrid />
                            <span className="group-data-[state=collapsed]:hidden">Planner</span>
                            </Link>
                        </SidebarMenuButton>
                        </SidebarMenuItem>
                        <SidebarMenuItem>
                        <SidebarMenuButton asChild isActive={pathname === '/dashboard'}>
                            <Link href="/dashboard">
                            <BarChart3 />
                            <span className="group-data-[state=collapsed]:hidden">Dashboard</span>
                            </Link>
                        </SidebarMenuButton>
                        </SidebarMenuItem>
                            <SidebarMenuItem>
                        <SidebarMenuButton asChild isActive={pathname === '/brain-dump'}>
                            <Link href="/brain-dump">
                            <BrainCircuit />
                            <span className="group-data-[state=collapsed]:hidden">Brain Dump</span>
                            </Link>
                        </SidebarMenuButton>
                        </SidebarMenuItem>
                            <SidebarMenuItem>
                        <SidebarMenuButton asChild isActive={pathname === '/settings'}>
                            <Link href="/settings">
                            <Settings />
                            <span className="group-data-[state=collapsed]:hidden">Settings</span>
                            </Link>
                        </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                    <div className="flex flex-col gap-4 group-data-[state=collapsed]:hidden">
                        <TodaysFocus />
                    </div>
                </SidebarContent>
            </Sidebar>
            <SidebarInset>
                <div className="flex flex-1 flex-col min-h-screen">
                    <header className="flex items-center justify-between p-2 md:p-4 border-b gap-2 bg-background">
                        <div className="flex items-center gap-2">
                            <SidebarTrigger />
                            <h1 className="text-2xl md:text-3xl font-headline text-foreground/90">{title}</h1>
                        </div>
                        <UserMenu />
                    </header>
                        <main className="flex-1 flex flex-col relative">
                           {children}
                        </main>
                </div>
            </SidebarInset>
            <DailyCheckInDialog />
        </SidebarProvider>
    )
}

function AppWithPopups({ children }: { children: React.ReactNode }) {
    const { rewardPayload } = useWeeklyPlanner();
    return (
        <>
            <AppLayout>{children}</AppLayout>
            <CoinRewardPopup payload={rewardPayload} />
        </>
    )
}


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <title>Squirrel</title>
        <meta name="description" content="Your ADHD-friendly weekly planner to bring clarity and calm to your week." />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Inter:wght@400;500;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased bg-secondary/30">
        <FirebaseProvider>
          <AuthGuard>
            <WeeklyPlannerStateProvider>
               <AppWithPopups>
                  {children}
               </AppWithPopups>
            </WeeklyPlannerStateProvider>
          </AuthGuard>
        </FirebaseProvider>
        <Toaster />
      </body>
    </html>
  );
}
