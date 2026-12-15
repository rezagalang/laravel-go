import { Head, Link, router, usePage } from '@inertiajs/react';
import { ChevronsUpDown, LayoutDashboard, LoaderCircle, LogOut, Users, X } from 'lucide-react';
import { useRef, useState, type ComponentType, type PropsWithChildren } from 'react';

import ThemeToggle from '@/components/theme-toggle';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarInset,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarProvider,
    SidebarRail,
    SidebarTrigger,
    useSidebar,
} from '@/components/ui/sidebar';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { initials } from '@/lib/format';
import type { SharedProps } from '@/types';

type NavItem = {
    title: string;
    href: string;
    icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
};

const adminItems: NavItem[] = [
    { title: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { title: 'Users', href: '/users', icon: Users },
];

function SidebarBrand({ name }: { name: string }) {
    const { isMobile, setOpenMobile } = useSidebar();

    return (
        <SidebarHeader className="h-16 justify-center border-b border-sidebar-border px-2 group-data-[collapsible=icon]:pr-[7px]">
            <div className="flex items-center gap-2">
                <Link
                    href="/dashboard"
                    aria-label={`${name} — Dashboard`}
                    className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2 outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0 group-data-[collapsible=icon]:px-0"
                >
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sm font-semibold text-sidebar-primary-foreground shadow-xs group-data-[collapsible=icon]:size-8">
                        {name.charAt(0).toUpperCase()}
                    </div>
                    <div className="grid min-w-0 leading-tight group-data-[collapsible=icon]:hidden">
                        <span className="truncate text-sm font-semibold tracking-tight">{name}</span>
                        <span className="truncate text-[11px] font-medium text-sidebar-foreground/55">Panel User</span>
                    </div>
                </Link>
                {isMobile && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="shrink-0"
                        onClick={() => setOpenMobile(false)}
                        aria-label="Tutup sidebar"
                    >
                        <X className="size-4" />
                    </Button>
                )}
            </div>
        </SidebarHeader>
    );
}

function SidebarNav({ items }: { items: NavItem[] }) {
    const { url } = usePage();
    const { isMobile, setOpenMobile } = useSidebar();

    return (
        <SidebarGroup className="py-4">
            <SidebarGroupLabel className="mb-1 group-data-[collapsible=icon]:mb-0">Menu utama</SidebarGroupLabel>
            <SidebarGroupContent>
                <SidebarMenu>
                    {items.map((item) => (
                        <SidebarMenuItem key={item.href}>
                            <SidebarMenuButton
                                asChild
                                tooltip={item.title}
                                isActive={url.startsWith(item.href)}
                                className="h-10 px-2 text-[13px] font-medium"
                            >
                                <Link
                                    href={item.href}
                                    onClick={() => {
                                        if (isMobile) {
                                            setOpenMobile(false);
                                        }
                                    }}
                                >
                                    <item.icon />
                                    <span className="group-data-[collapsible=icon]:hidden">{item.title}</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    ))}
                </SidebarMenu>
            </SidebarGroupContent>
        </SidebarGroup>
    );
}

function SidebarProfile({ user }: { user: SharedProps['user'] }) {
    const { state, isMobile } = useSidebar();
    const [processing, setProcessing] = useState(false);
    const loggingOut = useRef(false);
    const name = user?.name ?? 'User';
    const email = user?.email;

    function logout() {
        if (loggingOut.current) {
            return;
        }

        loggingOut.current = true;
        setProcessing(true);

        router.post(
            '/logout',
            {},
            {
                onFinish: () => {
                    loggingOut.current = false;
                    setProcessing(false);
                },
            },
        );
    }

    return (
        <SidebarFooter className="border-t border-sidebar-border p-2">
            <DropdownMenu>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <DropdownMenuTrigger asChild>
                            <button
                                type="button"
                                aria-label={`Buka menu User ${name}`}
                                className="group flex w-full min-w-0 cursor-pointer items-center gap-3 rounded-lg border border-sidebar-border bg-sidebar-accent/45 px-[7px] py-2 text-left shadow-xs outline-none transition-[background-color,border-color,box-shadow] duration-200 hover:border-sidebar-ring/35 hover:bg-sidebar-accent active:bg-sidebar-accent focus-visible:border-sidebar-ring focus-visible:ring-2 focus-visible:ring-sidebar-ring/40 group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0 group-data-[collapsible=icon]:p-0!"
                            >
                                <Avatar className="size-8 shrink-0 group-data-[collapsible=icon]:size-7">
                                    <AvatarFallback className="text-xs">{initials(name)}</AvatarFallback>
                                </Avatar>
                                <div className="grid min-w-0 flex-1 leading-tight group-data-[collapsible=icon]:hidden">
                                    <span className="truncate text-sm font-medium">{name}</span>
                                    {email && <span className="truncate text-xs text-muted-foreground">{email}</span>}
                                </div>
                                <ChevronsUpDown
                                    className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground group-data-[collapsible=icon]:hidden"
                                    aria-hidden="true"
                                />
                            </button>
                        </DropdownMenuTrigger>
                    </TooltipTrigger>
                    <TooltipContent side="right" align="center" hidden={state !== 'collapsed' || isMobile}>
                        <div className="grid leading-tight">
                            <span className="font-medium">{name}</span>
                            {email && <span className="text-[11px] text-muted-foreground">{email}</span>}
                        </div>
                    </TooltipContent>
                </Tooltip>
                <DropdownMenuContent side="top" align="start" sideOffset={8} collisionPadding={8} className="w-56">
                    <DropdownMenuLabel className="px-2 py-2">
                        <div className="grid min-w-0 leading-tight">
                            <span className="truncate text-sm font-medium text-foreground">{name}</span>
                            {email && (
                                <span className="truncate text-xs font-normal text-muted-foreground">{email}</span>
                            )}
                        </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                        variant="destructive"
                        disabled={processing}
                        onSelect={(event) => {
                            event.preventDefault();
                            logout();
                        }}
                    >
                        {processing ? (
                            <LoaderCircle className="animate-spin" aria-hidden="true" />
                        ) : (
                            <LogOut aria-hidden="true" />
                        )}
                        {processing ? 'Keluar...' : 'Keluar'}
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </SidebarFooter>
    );
}

function Header({ title }: { title: string }) {
    return (
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border/70 bg-background/80 px-4 backdrop-blur-md supports-[backdrop-filter]:bg-background/70 md:px-4">
            <div className="flex min-w-0 items-center gap-3">
                <Tooltip>
                    <TooltipTrigger asChild>
                        <SidebarTrigger
                            size="icon"
                            aria-label="Tampilkan atau sembunyikan sidebar"
                            className="p-0 text-muted-foreground hover:text-foreground"
                        />
                    </TooltipTrigger>
                    <TooltipContent side="bottom" align="start">
                        Tampilkan atau sembunyikan sidebar
                    </TooltipContent>
                </Tooltip>
                <Separator orientation="vertical" className="h-6 self-center! bg-border" />
                <span className="hidden truncate text-sm font-medium text-muted-foreground sm:block">{title}</span>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
                <ThemeToggle />
            </div>
        </header>
    );
}

export default function AdminLayout({ title, children }: PropsWithChildren<{ title: string }>) {
    const { props, url } = usePage<SharedProps>();

    return (
        <SidebarProvider>
            <Head title={title} />
            <Sidebar collapsible="icon">
                <SidebarBrand name={props.name} />
                <SidebarContent>
                    <SidebarNav items={adminItems} />
                </SidebarContent>
                <SidebarProfile user={props.user} />
                <SidebarRail />
            </Sidebar>
            <SidebarInset>
                <Header title={title} />
                <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 md:px-8 md:py-8">
                    <div key={url} className="animate-page-enter">
                        {children}
                    </div>
                </main>
            </SidebarInset>
        </SidebarProvider>
    );
}
