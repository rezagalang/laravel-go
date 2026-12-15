import UserForm from '@/components/user-form';
import { Card, CardContent } from '@/components/ui/card';
import AdminLayout from '@/layouts/AdminLayout';
import type { User } from '@/types';

export default function Edit({ user }: { user: User }) {
    return (
        <AdminLayout title={`Edit ${user.name}`}>
            <Card className="max-w-xl">
                <CardContent className="pt-6">
                    <UserForm action={`/users/${user.id}`} method="put" user={user} submitLabel="Perbarui" />
                </CardContent>
            </Card>
        </AdminLayout>
    );
}