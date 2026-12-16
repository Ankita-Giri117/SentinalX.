import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Activity,
  Bell,
  FileBarChart,
  Globe,
  LayoutDashboard,
  Radar,
  Search,
  Settings,
  ShieldCheck,
  Siren,
  Waypoints,
} from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { DemoTag, SeverityBadge } from "@/components/soc/badges";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { formatTimestamp, securityEvents } from "@/lib/demo-data";

const NAV_ITEMS = [
  { title: "Overview", to: "/", icon: LayoutDashboard },
  { title: "Live Monitoring", to: "/live-monitoring", icon: Activity },
  { title: "Threat Detection", to: "/threat-detection", icon: Radar },
  { title: "Anomaly Analysis", to: "/anomaly-analysis", icon: Waypoints },
  { title: "IP Intelligence", to: "/ip-intelligence", icon: Globe },
  { title: "Incident Management", to: "/incidents", icon: Siren },
  { title: "Security Reports", to: "/reports", icon: FileBarChart },
  { title: "Settings", to: "/settings", icon: Settings },
] as const;

function AppSidebar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-14 justify-center border-b border-sidebar-border">
        <Link to="/" className="flex items-center gap-2.5 px-1 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
          <span className="grid size-8 shrink-0 place-items-center rounded-md bg-primary/15 text-primary">
            <ShieldCheck className="size-5" aria-hidden />
          </span>
          <span className="text-base font-semibold tracking-tight group-data-[collapsible=icon]:hidden">
            Sentinel<span className="text-primary">X</span>
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Security Operations</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV_ITEMS.map((item) => (
                <SidebarMenuItem key={item.to}>
                  <SidebarMenuButton asChild isActive={pathname === item.to} tooltip={item.title}>
                    <Link to={item.to}>
                      <item.icon aria-hidden />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border group-data-[collapsible=icon]:hidden">
        <div className="rounded-md border border-dashed border-sev-medium/40 p-3 text-xs text-muted-foreground">
          <p className="font-medium text-sev-medium">Demo environment</p>
          <p className="mt-1">No real systems are connected. All data is simulated.</p>
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}

function TopBar() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const alerts = securityEvents.filter((e) => e.severity === "critical").slice(0, 4);

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    void navigate({ to: "/live-monitoring", search: q ? { q } : {} });
  };

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b bg-background/95 px-4 backdrop-blur-sm">
      <SidebarTrigger aria-label="Toggle sidebar" />
      <form onSubmit={onSearch} role="search" className="relative w-full max-w-md">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search events, IPs, event types…"
          aria-label="Search all events"
          className="h-9 bg-card pl-9"
        />
      </form>

      <div className="ml-auto flex items-center gap-2">
        <DemoTag className="hidden sm:inline-flex" />

        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" className="relative" aria-label={`Notifications, ${alerts.length} demo alerts`}>
              <Bell className="size-4.5" aria-hidden />
              <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-sev-critical ring-2 ring-background" aria-hidden />
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-80 p-0">
            <div className="flex items-center justify-between border-b px-4 py-3">
              <p className="text-sm font-semibold">Notifications</p>
              <DemoTag />
            </div>
            <ul className="divide-y">
              {alerts.map((a) => (
                <li key={a.id} className="px-4 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-medium">{a.type}</p>
                    <SeverityBadge severity={a.severity} />
                  </div>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">
                    {a.sourceIp} · {formatTimestamp(a.timestamp)}
                  </p>
                </li>
              ))}
            </ul>
            <div className="border-t p-2">
              <Button asChild variant="ghost" size="sm" className="w-full">
                <Link to="/live-monitoring" search={{ severity: "critical" }}>
                  View all critical events
                </Link>
              </Button>
            </div>
          </PopoverContent>
        </Popover>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex items-center gap-2 rounded-md py-1 pr-2 pl-1 text-left hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
              aria-label="Profile menu"
            >
              <Avatar className="size-8">
                <AvatarFallback className="bg-primary/15 text-xs font-semibold text-primary">DA</AvatarFallback>
              </Avatar>
              <span className="hidden leading-tight md:block">
                <span className="block text-sm font-medium">Demo Analyst</span>
                <span className="block text-xs text-muted-foreground">SOC Tier 2</span>
              </span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              Demo Analyst
              <span className="block text-xs font-normal text-muted-foreground">
                Placeholder profile — sign-in isn't set up yet
              </span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/settings">
                <Settings className="size-4" aria-hidden />
                Settings
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar />
          <main className="mx-auto w-full max-w-[1600px] flex-1 p-4 md:p-6">{children}</main>
          <footer className="border-t px-6 py-3 text-xs text-muted-foreground">
            SentinelX interface preview · All events, IP addresses, incidents and metrics shown are
            simulated demo data. No real systems are being monitored.
          </footer>
        </div>
      </div>
    </SidebarProvider>
  );
}
