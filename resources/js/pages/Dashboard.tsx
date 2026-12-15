import { Link } from '@inertiajs/react';
import { ArrowRight, BadgeCheck, UserPlus, Users } from 'lucide-react';

import PageHeader from '@/components/page-header';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AdminLayout from '@/layouts/AdminLayout';
import { formatDate, initials } from '@/lib/format';
import type { User } from '@/types';

type Props = {
    totalUsers: number;
    verifiedUsers: number;
    newUsers: number;
    recentUsers: User[];
};

export default function Dashboard({ totalUsers, verifiedUsers, newUsers, recentUsers }: Props) {
    const stats = [
        { label: 'Total Users', value: totalUsers, icon: Users },
        { label: 'Email terverifikasi', value: verifiedUsers, icon: BadgeCheck },
        { label: 'Baru 7 hari terakhir', value: newUsers, icon: UserPlus },
    ];

    return (
        <AdminLayout title="Dashboard">
            <PageHeader title="Dashboard" description="Ringkasan aktivitas User aplikasi." />

            <section aria-label="Statistik Users" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {stats.map((stat) => (
                    <Card
                        key={stat.label}
                        className="group transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/15 hover:shadow-md"
                    >
                        <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
                            <CardDescription className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                {stat.label}
                            </CardDescription>
                            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground ring-1 ring-border/60 transition-colors duration-200 group-hover:bg-primary group-hover:text-primary-foreground">
                                <stat.icon className="size-5" aria-hidden="true" />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="font-heading text-3xl font-semibold tracking-tight tabular-nums md:text-[34px] md:leading-none">
                                {stat.value}
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </section>

            <Card className="mt-6">
                <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4 space-y-0">
                    <div className="space-y-1">
                        <CardTitle>User terbaru</CardTitle>
                        <CardDescription>Lima User yang paling baru dibuat.</CardDescription>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                        <Link href="/users">
                            Lihat semua
                            <ArrowRight className="size-3.5" aria-hidden="true" />
                        </Link>
                    </Button>
                </CardHeader>
                <CardContent>
                    {recentUsers.length === 0 ? (
                        <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border/70 py-10 text-center">
                            <div className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                                <Users className="size-4" aria-hidden="true" />
                            </div>
                            <p className="text-sm font-medium">Belum ada User</p>
                            <p className="text-xs text-muted-foreground">User yang baru dibuat akan tampil di sini.</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-border/70">
                            {recentUsers.map((user) => (
                                <div key={user.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                                    <Avatar className="size-9">
                                        <AvatarFallback className="text-xs">{initials(user.name)}</AvatarFallback>
                                    </Avatar>
                                    <div className="min-w-0 flex-1">
                                        <div className="truncate text-sm font-medium">{user.name}</div>
                                        <div className="truncate text-xs text-muted-foreground sm:text-sm">
                                            {user.email}
                                        </div>
                                    </div>
                                    <div className="shrink-0 text-right text-xs text-muted-foreground tabular-nums sm:text-sm">
                                        {formatDate(user.created_at)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </AdminLayout>
    );
}
