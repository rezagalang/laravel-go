import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AdminLayout from '@/layouts/AdminLayout';
import type { User } from '@/types';

type Props = {
    totalUsers: number;
    recentUsers: User[];
};

export default function Dashboard({ totalUsers, recentUsers }: Props) {
    return (
        <AdminLayout title="Dashboard">
            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader>
                        <CardDescription>Total pengguna</CardDescription>
                        <CardTitle className="text-3xl">{totalUsers}</CardTitle>
                    </CardHeader>
                </Card>
            </div>

            <Card className="mt-6">
                <CardHeader>
                    <CardTitle>Pengguna terbaru</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Nama</TableHead>
                                <TableHead>Email</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {recentUsers.map((user) => (
                                <TableRow key={user.id}>
                                    <TableCell>{user.name}</TableCell>
                                    <TableCell>{user.email}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </AdminLayout>
    );
}