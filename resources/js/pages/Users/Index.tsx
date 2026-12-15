import { Link, router } from '@inertiajs/react';
import { Ellipsis, LoaderCircle, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';

import DataTable, { DataTableErrorBoundary, type DataTableColumn } from '@/components/data-table';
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
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import AdminLayout from '@/layouts/AdminLayout';
import { formatDate, initials } from '@/lib/format';
import type { User } from '@/types';

const getUserSearchText = (user: User) => `${user.name} ${user.email}`;

export default function Index({ users }: { users: User[] }) {
    const [target, setTarget] = useState<User | null>(null);
    const [processing, setProcessing] = useState(false);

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

    const columns: DataTableColumn<User>[] = [
        {
            id: 'user',
            label: 'User',
            header: 'User',
            hideable: false,
            headerClassName: 'w-[45%]',
            className: 'py-3.5',
            sortValue: (user) => user.name,
            skeleton: (
                <div className="flex items-center gap-3">
                    <Skeleton className="size-9 shrink-0 rounded-full" />
                    <div className="grid gap-2">
                        <Skeleton className="h-3.5 w-28" />
                        <Skeleton className="h-3 w-40 max-w-[180px]" />
                    </div>
                </div>
            ),
            cell: (user) => (
                <div className="flex items-center gap-3">
                    <Avatar className="size-9">
                        <AvatarFallback className="text-xs">{initials(user.name)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 max-w-[220px] sm:max-w-xs">
                        <div className="truncate text-sm font-medium">{user.name}</div>
                        <div className="truncate text-xs text-muted-foreground">{user.email}</div>
                    </div>
                </div>
            ),
        },
        {
            id: 'status',
            label: 'Status',
            header: 'Status',
            sortValue: (user) => (user.email_verified_at ? 1 : 0),
            skeleton: <Skeleton className="h-6 w-36 rounded-full" />,
            cell: (user) => (
                <Badge variant={user.email_verified_at ? 'secondary' : 'outline'}>
                    <span
                        aria-hidden="true"
                        className={`size-1.5 rounded-full ${
                            user.email_verified_at ? 'bg-foreground/70' : 'bg-muted-foreground/50'
                        }`}
                    />
                    {user.email_verified_at ? 'Terverifikasi' : 'Belum verifikasi'}
                </Badge>
            ),
        },
        {
            id: 'created',
            label: 'Dibuat',
            header: 'Dibuat',
            sortValue: (user) => new Date(user.created_at).getTime(),
            skeleton: <Skeleton className="h-4 w-24" />,
            className: 'text-sm text-muted-foreground tabular-nums',
            cell: (user) => formatDate(user.created_at),
        },
        {
            id: 'actions',
            label: 'Aksi',
            header: <span className="sr-only">Aksi</span>,
            hideable: false,
            align: 'right',
            headerClassName: 'w-14',
            skeleton: <Skeleton className="ml-auto size-8 rounded-lg" />,
            cell: (user) => (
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
                        <DropdownMenuItem variant="destructive" onSelect={() => setTarget(user)}>
                            <Trash2 className="size-4" aria-hidden="true" /> Hapus
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            ),
        },
    ];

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
                <CardHeader>
                    <CardTitle>Semua Users</CardTitle>
                    <CardDescription>Kelola data User yang terdaftar di aplikasi.</CardDescription>
                </CardHeader>
                <CardContent>
                    <DataTableErrorBoundary
                        title="Gagal menampilkan data User"
                        description="Terjadi kesalahan saat menampilkan tabel User. Silakan muat ulang halaman."
                    >
                        <DataTable
                            data={users}
                            columns={columns}
                            getRowId={(user) => user.id}
                            getRowLabel={(user) => user.name}
                            getSearchText={getUserSearchText}
                            itemLabel="User"
                            selectable
                            loading={processing}
                            initialPageSize={10}
                            pageSizeOptions={[10, 25, 50, 100]}
                            searchPlaceholder="Cari nama atau email..."
                            searchLabel="Cari User"
                            emptyTitle="Belum ada User"
                            emptyDescription="Tambahkan User baru untuk mulai mengelola akses aplikasi."
                            noResultsTitle="User tidak ditemukan"
                            noResultsDescription={(value) => (
                                <>
                                    Tidak ada hasil untuk <span className="font-medium text-foreground">“{value}”</span>
                                    . Coba kata kunci lain.
                                </>
                            )}
                            resetSearchLabel="Reset pencarian"
                        />
                    </DataTableErrorBoundary>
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
