import PageHeader from '@/components/page-header';
import UserForm from '@/components/user-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AdminLayout from '@/layouts/AdminLayout';
import type { User } from '@/types';

export default function Edit({
    user,
    role,
    roles,
    roleLocked,
}: {
    user: User;
    role?: string;
    roles?: string[];
    roleLocked?: boolean;
}) {
    return (
        <AdminLayout title={`Edit ${user.name}`}>
            <PageHeader title="Edit User" description={`Perbarui data User ${user.email}.`} />
            <Card className="max-w-2xl">
                <CardHeader>
                    <CardTitle>Informasi User</CardTitle>
                    <CardDescription>Ubah data User atau atur ulang password jika diperlukan.</CardDescription>
                </CardHeader>
                <CardContent>
                    <UserForm
                        action={`/users/${user.id}`}
                        method="put"
                        user={user}
                        role={role}
                        roles={roles}
                        roleLocked={roleLocked}
                        submitLabel="Perbarui"
                    />
                </CardContent>
            </Card>
        </AdminLayout>
    );
}
