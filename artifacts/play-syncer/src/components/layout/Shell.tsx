import { Link, useLocation } from "wouter";
import { LayoutDashboard, Gamepad2, AlertTriangle, User, LogOut, Menu, Moon, Sun, Bell } from "lucide-react";
import { useGetAdminMe, getGetAdminMeQueryKey } from "@workspace/api-client-react";
import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";

const navItems = [
  { href: "/", label: "داشبورد", icon: LayoutDashboard },
  { href: "/games", label: "بازی‌ها", icon: Gamepad2 },
  { href: "/report", label: "گزارش مشکل", icon: AlertTriangle },
  { href: "/profile", label: "پروفایل", icon: User },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { data: admin, isLoading } = useGetAdminMe({ query: { queryKey: getGetAdminMeQueryKey() } });
  const { theme, setTheme } = useTheme();

  const initials = admin ? `${admin.firstName[0]}${admin.lastName[0]}` : "PS";

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-card border-l border-border">
      <div className="p-6 pb-2">
        <h2 className="text-2xl font-black text-primary tracking-tight">PlaySyncer</h2>
        <p className="text-sm text-muted-foreground mt-1">مدیریت حساب‌ها</p>
      </div>
      <nav className="flex-1 p-4 space-y-1 mt-6">
        {navItems.map((item) => {
          const isActive = location === item.href;
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive ? "bg-primary text-primary-foreground font-medium" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}>
              <Icon size={20} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="p-4 mt-auto">
        <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/10">
          <LogOut className="mr-2 ml-2 h-5 w-5" />
          خروج از حساب
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-background text-foreground selection:bg-primary/30">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-72 fixed top-0 right-0 h-full z-20">
        <SidebarContent />
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:mr-72">
        {/* Topbar */}
        <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-lg border-b border-border px-4 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4 lg:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="shrink-0">
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">منو</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="p-0 w-72">
                <SidebarContent />
              </SheetContent>
            </Sheet>
            <h2 className="text-xl font-bold text-primary">PlaySyncer</h2>
          </div>

          <div className="flex items-center gap-4 mr-auto">
            <Button variant="ghost" size="icon" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
              {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              <span className="absolute top-2 right-2.5 h-2 w-2 rounded-full bg-destructive border border-background"></span>
            </Button>
            <div className="flex items-center gap-3 border-r border-border pr-4">
              <div className="text-left hidden sm:block">
                {isLoading ? (
                  <Skeleton className="h-4 w-24 mb-1" />
                ) : (
                  <p className="text-sm font-medium">{admin?.firstName} {admin?.lastName}</p>
                )}
                {isLoading ? (
                  <Skeleton className="h-3 w-16" />
                ) : (
                  <p className="text-xs text-muted-foreground">{admin?.role === "SUPER_ADMIN" ? "مدیر ارشد" : "مدیر"}</p>
                )}
              </div>
              <Avatar className="h-10 w-10 border border-primary/20">
                <AvatarFallback className="bg-primary/10 text-primary font-bold">{initials}</AvatarFallback>
              </Avatar>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 lg:p-8 overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}