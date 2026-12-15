import PageHeader from '@/components/page-header';
import UserForm from '@/components/user-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AdminLayout from '@/layouts/AdminLayout';

export default function Create({ roles, role }: { roles?: string[]; role?: string }) {
    return (
        <AdminLayout title="Tambah User">
            <PageHeader title="Tambah User" description="Buat User baru untuk aplikasi." />
            <Card className="max-w-2xl">
                <CardHeader>
                    <CardTitle>Informasi User</CardTitle>
                    <CardDescription>Lengkapi data berikut untuk membuat User baru.</CardDescription>
                </CardHeader>
                <CardContent>
                    <UserForm action="/users" method="post" role={role} roles={roles} submitLabel="Simpan" />
                </CardContent>
            </Card>
        </AdminLayout>
    );
}
