import { Form, Link } from '@inertiajs/react';
import { AlertCircle, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail, Save, UserRound, X } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

type Props = {
    action: string;
    method: 'post' | 'put';
    user?: { name: string; email: string };
    role?: string;
    roles?: string[];
    roleLocked?: boolean;
    submitLabel: string;
};

const defaultRoles = ['Admin', 'Customer'];

export default function UserForm({
    action,
    method,
    user,
    role,
    roles = defaultRoles,
    roleLocked = false,
    submitLabel,
}: Props) {
    const [showPassword, setShowPassword] = useState(false);
    const [selectedRole, setSelectedRole] = useState(role ?? 'Customer');

    return (
        <Form action={action} method={method} className="space-y-6">
            {({ errors, processing }) => (
                <>
                    <div className="space-y-5">
                        <div className="space-y-2">
                            <Label htmlFor="name">Nama lengkap</Label>
                            <div className="relative">
                                <UserRound
                                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                                    aria-hidden="true"
                                />
                                <Input
                                    id="name"
                                    name="name"
                                    defaultValue={user?.name}
                                    autoComplete="off"
                                    placeholder="Masukkan nama lengkap"
                                    className="pl-9"
                                    aria-invalid={Boolean(errors.name)}
                                    aria-describedby={errors.name ? 'name-error' : undefined}
                                />
                            </div>
                            {errors.name && (
                                <p
                                    id="name-error"
                                    role="alert"
                                    className="flex items-start gap-1.5 text-sm text-destructive"
                                >
                                    <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                                    <span>{errors.name}</span>
                                </p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <div className="relative">
                                <Mail
                                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                                    aria-hidden="true"
                                />
                                <Input
                                    id="email"
                                    name="email"
                                    type="email"
                                    defaultValue={user?.email}
                                    autoComplete="off"
                                    placeholder="nama@email.com"
                                    className="pl-9"
                                    aria-invalid={Boolean(errors.email)}
                                    aria-describedby={errors.email ? 'email-error' : undefined}
                                />
                            </div>
                            {errors.email && (
                                <p
                                    id="email-error"
                                    role="alert"
                                    className="flex items-start gap-1.5 text-sm text-destructive"
                                >
                                    <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                                    <span>{errors.email}</span>
                                </p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="role">Role</Label>
                            <Select
                                name="role"
                                value={selectedRole}
                                onValueChange={setSelectedRole}
                                disabled={roleLocked}
                            >
                                <SelectTrigger
                                    id="role"
                                    className="w-full"
                                    aria-invalid={Boolean(errors.role)}
                                    aria-describedby={errors.role ? 'role-error' : roleLocked ? 'role-help' : undefined}
                                >
                                    <SelectValue placeholder="Pilih role" />
                                </SelectTrigger>
                                <SelectContent>
                                    {roles.map((option) => (
                                        <SelectItem key={option} value={option}>
                                            {option}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {roleLocked ? (
                                <p id="role-help" className="text-xs leading-relaxed text-muted-foreground">
                                    Role kamu sendiri tidak dapat diubah.
                                </p>
                            ) : (
                                <p className="text-xs leading-relaxed text-muted-foreground">
                                    Admin dapat mengelola Users, Customer hanya melihat halaman Customer.
                                </p>
                            )}
                            {errors.role && (
                                <p
                                    id="role-error"
                                    role="alert"
                                    className="flex items-start gap-1.5 text-sm text-destructive"
                                >
                                    <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                                    <span>{errors.role}</span>
                                </p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <div className="relative">
                                <LockKeyhole
                                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                                    aria-hidden="true"
                                />
                                <Input
                                    id="password"
                                    name="password"
                                    type={showPassword ? 'text' : 'password'}
                                    autoComplete="new-password"
                                    placeholder={user ? 'Kosongkan jika tidak diubah' : 'Minimal 8 karakter'}
                                    className="pr-11 pl-9"
                                    aria-invalid={Boolean(errors.password)}
                                    aria-describedby={
                                        errors.password ? 'password-error password-help' : 'password-help'
                                    }
                                />
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon-sm"
                                    onClick={() => setShowPassword((previous) => !previous)}
                                    className="absolute top-0 right-1 bottom-0 my-auto text-muted-foreground hover:text-foreground"
                                    aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                                    aria-pressed={showPassword}
                                >
                                    {showPassword ? (
                                        <EyeOff className="size-4" aria-hidden="true" />
                                    ) : (
                                        <Eye className="size-4" aria-hidden="true" />
                                    )}
                                </Button>
                            </div>
                            <p id="password-help" className="text-xs leading-relaxed text-muted-foreground">
                                {user ? 'Kosongkan jika tidak ingin mengganti password.' : 'Minimal 8 karakter.'}
                            </p>
                            {errors.password && (
                                <p
                                    id="password-error"
                                    role="alert"
                                    className="flex items-start gap-1.5 text-sm text-destructive"
                                >
                                    <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                                    <span>{errors.password}</span>
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-col-reverse gap-2 border-t border-border/70 pt-5 sm:flex-row sm:justify-end">
                        <Button
                            variant="outline"
                            asChild
                            className={processing ? 'pointer-events-none opacity-50' : undefined}
                        >
                            <Link
                                href="/users"
                                aria-disabled={processing || undefined}
                                tabIndex={processing ? -1 : undefined}
                                onClick={(event) => {
                                    if (processing) {
                                        event.preventDefault();
                                    }
                                }}
                            >
                                <X className="size-4" aria-hidden="true" /> Batal
                            </Link>
                        </Button>
                        <Button type="submit" disabled={processing} className="min-w-36">
                            {processing ? (
                                <>
                                    <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> Menyimpan...
                                </>
                            ) : (
                                <>
                                    <Save className="size-4" aria-hidden="true" /> {submitLabel}
                                </>
                            )}
                        </Button>
                    </div>
                </>
            )}
        </Form>
    );
}
