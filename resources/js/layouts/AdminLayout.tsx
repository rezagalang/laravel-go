import { Link, usePage } from '@inertiajs/react';
import { LayoutDashboard, Users } from 'lucide-react';
import type { PropsWithChildren } from 'react';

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
    SidebarTrigger,
} from '@/components/ui/sidebar';

type SharedProps = {
    name: string;
    user: { name: string; email: string } | null;
};

const items = [
    { title: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { title: 'Users', href: '/users', icon: Users },
];

export default function AdminLayout({ title, children }: PropsWithChildren<{ title: string }>) {
    const { props, url } = usePage<SharedProps>();

    return (
        <SidebarProvider>
            <Sidebar>
                <SidebarHeader className="px-4 py-3 text-base font-semibold">{props.name}</SidebarHeader>
                <SidebarContent>
                    <SidebarGroup>
                        <SidebarGroupLabel>Menu</SidebarGroupLabel>
                        <SidebarGroupContent>
                            <SidebarMenu>
                                {items.map((item) => (
                                    <SidebarMenuItem key={item.href}>
                                        <SidebarMenuButton asChild isActive={url.startsWith(item.href)}>
                                            <Link href={item.href}>
                                                <item.icon />
                                                <span>{item.title}</span>
                                            </Link>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                ))}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                </SidebarContent>
                <SidebarFooter className="px-4 py-3 text-sm">
                    <div className="font-medium">{props.user?.name}</div>
                    <div className="text-muted-foreground">{props.user?.email}</div>
                </SidebarFooter>
            </Sidebar>
            <SidebarInset>
                <header className="flex h-14 items-center gap-2 border-b px-4">
                    <SidebarTrigger />
                    <h1 className="font-semibold">{title}</h1>
                </header>
                <main className="p-4 md:p-6">{children}</main>
            </SidebarInset>
        </SidebarProvider>
    );
}