import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { 
  LayoutDashboard, 
  Plane, 
  FileText, 
  CreditCard, 
  Users,
  Info, 
  Settings, 
  LogOut,
  Menu,
  X,
  ChevronRight,
  User,
  Search,
  Bell
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase";
import { doc, getDocFromServer } from "firebase/firestore";

const menuItems = [
  { icon: <LayoutDashboard className="w-5 h-5" />, label: "Dashboard", path: "/dashboard" },
  { icon: <FileText className="w-5 h-5" />, label: "Cotações", path: "/cotacoes" },
  { icon: <CreditCard className="w-5 h-5" />, label: "Despesas", path: "/despesas" },
  { icon: <Users className="w-5 h-5" />, label: "Funcionários", path: "/funcionarios" },
  { icon: <Info className="w-5 h-5" />, label: "Sobre", path: "/sobre" },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  // Connection test for Firestore
  useEffect(() => {
    async function testConnection() {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration. This message appears if your firestore rules or configuration are incorrect.");
        }
      }
    }
    testConnection();
  }, []);

  const breadcrumbs = location.pathname
    .split("/")
    .filter(Boolean)
    .map((path, index, array) => {
      const url = `/${array.slice(0, index + 1).join("/")}`;
      const menuItem = menuItems.find((item) => item.path === url);
      return {
        label: menuItem ? menuItem.label : path.charAt(0).toUpperCase() + path.slice(1),
        url,
        isLast: index === array.length - 1,
      };
    });

  const SidebarContent = ({ onItemClick }: { onItemClick?: () => void }) => (
    <div className="flex flex-col h-full py-6">
      <div className="px-6 mb-8 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-bold text-xl shadow-lg shadow-primary/20">
          A
        </div>
        <div>
          <h2 className="font-bold text-lg leading-none">Trip Flow</h2>
          <p className="text-xs text-muted-foreground mt-1">Autec Travel</p>
        </div>
      </div>

      <ScrollArea className="flex-1 px-4">
        <div className="space-y-1">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={onItemClick}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group",
                location.pathname === item.path
                  ? "bg-primary text-primary-foreground shadow-md shadow-primary/10"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <span className={cn(
                "transition-transform duration-200 group-hover:scale-110",
                location.pathname === item.path ? "text-primary-foreground" : "text-muted-foreground group-hover:text-primary"
              )}>
                {item.icon}
              </span>
              {item.label}
              {location.pathname === item.path && (
                <ChevronRight className="w-4 h-4 ml-auto opacity-50" />
              )}
            </Link>
          ))}
        </div>

        <Separator className="my-6 mx-2" />

        <div className="space-y-1">
          <Button variant="ghost" className="w-full justify-start gap-3 px-3 text-muted-foreground hover:text-foreground">
            <Settings className="w-5 h-5" />
            Configurações
          </Button>
          <Button 
            variant="ghost" 
            className="w-full justify-start gap-3 px-3 text-rose-500 hover:text-rose-600 hover:bg-rose-50"
            onClick={handleLogout}
          >
            <LogOut className="w-5 h-5" />
            Sair
          </Button>
        </div>
      </ScrollArea>

      <div className="px-4 mt-auto">
        <div className="p-4 rounded-xl bg-muted/50 border border-border flex items-center gap-3">
          <Avatar className="w-10 h-10 border-2 border-background">
            <AvatarImage src={(user as any)?.photoURL || undefined} />
            <AvatarFallback className="bg-primary/10 text-primary font-bold">
              {user?.displayName ? user.displayName.charAt(0).toUpperCase() : <User className="w-4 h-4" />}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate">{user?.displayName || "Usuário"}</p>
            <p className="text-[10px] text-muted-foreground truncate flex items-center gap-1">
              {(user as any)?.isEmployee ? (
                <>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Colaborador
                </>
              ) : user?.email}
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-72 flex-col border-r border-border bg-card/50 backdrop-blur-xl">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
        <SheetContent side="left" className="p-0 w-72">
          <SidebarContent onItemClick={() => setIsMobileMenuOpen(false)} />
        </SheetContent>
      </Sheet>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 border-b border-border bg-background/80 backdrop-blur-md flex items-center justify-between px-6 lg:px-8 z-10">
          <div className="flex items-center gap-4 flex-1">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden shrink-0"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu className="w-6 h-6" />
            </Button>
            <div className="hidden lg:block overflow-hidden">
              <Breadcrumb>
                <BreadcrumbList className="flex-nowrap whitespace-nowrap overflow-x-auto no-scrollbar max-w-full">
                  <BreadcrumbItem className="shrink-0">
                    <BreadcrumbLink render={<Link to="/dashboard" />}>Home</BreadcrumbLink>
                  </BreadcrumbItem>
                  {breadcrumbs.length > 0 && breadcrumbs[0].url !== "/dashboard" && (
                    <BreadcrumbSeparator />
                  )}
                  {breadcrumbs.map((crumb, index) => (
                    <React.Fragment key={crumb.url}>
                      {crumb.url !== "/dashboard" && (
                        <>
                          <BreadcrumbItem>
                            {crumb.isLast ? (
                              <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
                            ) : (
                              <BreadcrumbLink render={<Link to={crumb.url} />}>
                                {crumb.label}
                              </BreadcrumbLink>
                            )}
                          </BreadcrumbItem>
                          {!crumb.isLast && <BreadcrumbSeparator />}
                        </>
                      )}
                    </React.Fragment>
                  ))}
                </BreadcrumbList>
              </Breadcrumb>
            </div>
            <div className="relative flex-1 max-w-md hidden md:block">
              <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                <Search className="w-4 h-4 text-muted-foreground" />
              </div>
              <input 
                type="text" 
                placeholder="Buscar viagens..." 
                className="w-full bg-muted/30 border-none rounded-full py-1.5 pl-9 pr-4 text-xs focus:ring-2 focus:ring-primary/20 transition-all duration-200"
              />
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-3">
            <Button variant="ghost" size="icon" className="rounded-full md:hidden w-8 h-8">
              <Search className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" className="rounded-full relative w-8 h-8">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-rose-500 rounded-full border-2 border-background" />
            </Button>
            <Button variant="outline" size="icon" className="rounded-full hidden sm:flex w-8 h-8">
              <User className="w-4 h-4" />
            </Button>
          </div>
        </header>

        {/* Page Content */}
        <ScrollArea className="flex-1">
          <div className="min-h-full">
            {children}
          </div>
        </ScrollArea>
      </main>
    </div>
  );
}
