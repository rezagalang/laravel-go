import { Form, Link } from '@inertiajs/react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Props = {
    action: string;
    method: 'post' | 'put';
    user?: { name: string; email: string };
    submitLabel: string;
};

export default function UserForm({ action, method, user, submitLabel }: Props) {
    return (
        <Form action={action} method={method} className="space-y-4">
            {({ errors, processing }) => (
                <>
                    <div className="space-y-2">
                        <Label htmlFor="name">Nama</Label>
                        <Input id="name" name="name" defaultValue={user?.name} />
                        {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" name="email" type="email" defaultValue={user?.email} />
                        {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="password">Password</Label>
                        <Input
                            id="password"
                            name="password"
                            type="password"
                            placeholder={user ? 'Kosongkan jika tidak diganti' : undefined}
                        />
                        {errors.password && <p className="text-sm text-destructive">{errors.password}</p>}
                    </div>
                    <div className="flex gap-2">
                        <Button type="submit" disabled={processing}>
                            {submitLabel}
                        </Button>
                        <Button variant="outline" asChild>
                            <Link href="/users">Batal</Link>
                        </Button>
                    </div>
                </>
            )}
        </Form>
    );
}