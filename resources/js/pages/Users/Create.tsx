import UserForm from '@/components/user-form';
import { Card, CardContent } from '@/components/ui/card';
import AdminLayout from '@/layouts/AdminLayout';

export default function Create() {
    return (
        <AdminLayout title="Tambah user">
            <Card className="max-w-xl">
                <CardContent className="pt-6">
                    <UserForm action="/users" method="post" submitLabel="Simpan" />
                </CardContent>
            </Card>
        </AdminLayout>
    );
}