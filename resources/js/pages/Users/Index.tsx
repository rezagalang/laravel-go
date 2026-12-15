import { Link, router } from '@inertiajs/react';
import { Ellipsis, LoaderCircle, Pencil, Plus, Search, SearchX, Trash2, Users, X } from 'lucide-react';
import { useState } from 'react';

import PageHeader from '@/components/page-header';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogMedia,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import AdminLayout from '@/layouts/AdminLayout';
import { formatDate, initials } from '@/lib/format';
import type { User } from '@/types';

export default function Index({ users }: { users: User[] }) {
    const [query, setQuery] = useState('');
    const [target, setTarget] = useState<User | null>(null);
    const [processing, setProcessing] = useState(false);

    const trimmedQuery = query.trim();
    const hasQuery = trimmedQuery.length > 0;
    const filtered = users.filter((user) =>
        `${user.name} ${user.email}`.toLowerCase().includes(trimmedQuery.toLowerCase()),
    );

    function destroy() {
        if (!target || processing) {
            return;
        }

        setProcessing(true);
        router.delete(`/users/${target.id}`, {
            preserveScroll: true,
            onFinish: () => {
                setProcessing(false);
                setTarget(null);
            },
        });
    }

    return (
        <AdminLayout title="Users">
            <PageHeader
                title="Users"
                description="Kelola Users yang dapat mengakses aplikasi."
                actions={
                    <Button asChild>
                        <Link href="/users/create">
                            <Plus aria-hidden="true" /> Tambah User
                        </Link>
                    </Button>
                }
            />

            <Card>
                <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4 space-y-0">
                    <div className="space-y-1">
                        <CardTitle>Semua Users</CardTitle>
                        <CardDescription>
                            {hasQuery
                                ? `${filtered.length} dari ${users.length} User`
                                : `${users.length} User terdaftar`}
                        </CardDescription>
                    </div>
                    <div className="relative w-full sm:w-72">
                        <Search
                            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                            aria-hidden="true"
                        />
                        <Input
                            type="search"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Cari nama atau email..."
                            aria-label="Cari User"
                            className="h-9 pl-9"
                        />
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="overflow-hidden rounded-lg border border-border/80">
                        <Table>
                            <TableHeader className="bg-muted/40">
                                <TableRow>
                                    <TableHead className="w-[45%]">User</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Dibuat</TableHead>
                                    <TableHead className="w-14 text-right">
                                        <span className="sr-only">Aksi</span>
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filtered.map((user) => (
                                    <TableRow key={user.id}>
                                        <TableCell className="py-3.5">
                                            <div className="flex items-center gap-3">
                                                <Avatar className="size-9">
                                                    <AvatarFallback className="text-xs">
                                                        {initials(user.name)}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div className="min-w-0 max-w-[220px] sm:max-w-xs">
                                                    <div className="truncate text-sm font-medium">{user.name}</div>
                                                    <div className="truncate text-xs text-muted-foreground">
                                                        {user.email}
                                                    </div>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={user.email_verified_at ? 'secondary' : 'outline'}>
                                                <span
                                                    aria-hidden="true"
                                                    className={`size-1.5 rounded-full ${
                                                        user.email_verified_at
                                                            ? 'bg-foreground/70'
                                                            : 'bg-muted-foreground/50'
                                                    }`}
                                                />
                                                {user.email_verified_at ? 'Terverifikasi' : 'Belum verifikasi'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-sm text-muted-foreground tabular-nums">
                                            {formatDate(user.created_at)}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <DropdownMenu>
                                                <Tooltip>
                                                    <TooltipTrigger asChild>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon-sm"
                                                                aria-label={`Aksi untuk ${user.name}`}
                                                                className="text-muted-foreground hover:text-foreground"
                                                            >
                                                                <Ellipsis className="size-4" />
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                    </TooltipTrigger>
                                                    <TooltipContent side="bottom" align="end">
                                                        Aksi User
                                                    </TooltipContent>
                                                </Tooltip>
                                                <DropdownMenuContent align="end" className="min-w-40">
                                                    <DropdownMenuItem asChild>
                                                        <Link href={`/users/${user.id}/edit`}>
                                                            <Pencil className="size-4" aria-hidden="true" /> Edit
                                                        </Link>
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem
                                                        variant="destructive"
                                                        onSelect={() => setTarget(user)}
                                                    >
                                                        <Trash2 className="size-4" aria-hidden="true" /> Hapus
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {filtered.length === 0 && (
                                    <TableRow className="hover:bg-transparent">
                                        <TableCell colSpan={4} className="h-60 px-6 text-center whitespace-normal">
                                            <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                                                <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                                                    {hasQuery ? (
                                                        <SearchX className="size-5" aria-hidden="true" />
                                                    ) : (
                                                        <Users className="size-5" aria-hidden="true" />
                                                    )}
                                                </div>
                                                <p className="mt-1 text-sm font-medium text-foreground">
                                                    {hasQuery ? 'User tidak ditemukan' : 'Belum ada User'}
                                                </p>
                                                <p className="text-sm leading-relaxed text-muted-foreground">
                                                    {hasQuery ? (
                                                        <>
                                                            Tidak ada hasil untuk{' '}
                                                            <span className="font-medium text-foreground">
                                                                “{trimmedQuery}”
                                                            </span>
                                                            . Coba kata kunci lain.
                                                        </>
                                                    ) : (
                                                        'Tambahkan User baru untuk mulai mengelola akses aplikasi.'
                                                    )}
                                                </p>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>

            <AlertDialog
                open={target !== null}
                onOpenChange={(open) => {
                    if (!open && !processing) {
                        setTarget(null);
                    }
                }}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogMedia className="bg-destructive/10 text-destructive">
                            <Trash2 className="size-5" aria-hidden="true" />
                        </AlertDialogMedia>
                        <AlertDialogTitle>Hapus {target?.name}?</AlertDialogTitle>
                        <AlertDialogDescription>
                            User <span className="font-medium text-foreground">{target?.email}</span> akan dihapus
                            permanen dan tidak dapat dikembalikan.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={processing}>
                            <X className="size-4" aria-hidden="true" /> Batal
                        </AlertDialogCancel>
                        <AlertDialogAction
                            variant="destructive"
                            disabled={processing}
                            onClick={(event) => {
                                event.preventDefault();
                                destroy();
                            }}
                            className="min-w-36"
                        >
                            {processing ? (
                                <>
                                    <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> Menghapus...
                                </>
                            ) : (
                                <>
                                    <Trash2 className="size-4" aria-hidden="true" /> Hapus
                                </>
                            )}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </AdminLayout>
    );
}
