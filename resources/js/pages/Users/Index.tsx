import { Link, router } from '@inertiajs/react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AdminLayout from '@/layouts/AdminLayout';
import type { User } from '@/types';

export default function Index({ users }: { users: User[] }) {
    function destroy(user: User) {
        if (confirm(`Hapus ${user.name}?`)) {
            router.delete(`/users/${user.id}`);
        }
    }

    return (
        <AdminLayout title="Users">
            <div className="mb-4 flex justify-end">
                <Button asChild>
                    <Link href="/users/create">Tambah user</Link>
                </Button>
            </div>
            <Card>
                <CardContent className="pt-6">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Nama</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>Dibuat</TableHead>
                                <TableHead className="text-right">Aksi</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {users.map((user) => (
                                <TableRow key={user.id}>
                                    <TableCell>{user.name}</TableCell>
                                    <TableCell>{user.email}</TableCell>
                                    <TableCell>{new Date(user.created_at).toLocaleDateString('id-ID')}</TableCell>
                                    <TableCell className="space-x-2 text-right">
                                        <Button variant="outline" size="sm" asChild>
                                            <Link href={`/users/${user.id}/edit`}>Edit</Link>
                                        </Button>
                                        <Button variant="destructive" size="sm" onClick={() => destroy(user)}>
                                            Hapus
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </AdminLayout>
    );
}