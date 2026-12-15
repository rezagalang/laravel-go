import { Form, Head, usePage } from '@inertiajs/react';
import { AlertCircle, Eye, EyeOff, LoaderCircle, LockKeyhole, LogIn, Mail } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function Login() {
    const { name } = usePage<{ name: string }>().props;
    const [showPassword, setShowPassword] = useState(false);

    return (
        <div className="grid min-h-svh bg-background lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
            <Head title="Masuk" />

            <aside className="relative hidden overflow-hidden bg-inverse p-10 text-inverse-foreground lg:flex lg:flex-col lg:justify-between xl:p-14">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 -left-24 size-96 rounded-full bg-inverse-foreground/5 blur-3xl"
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-32 -bottom-32 size-[28rem] rounded-full bg-inverse-foreground/5 blur-3xl"
                />

                <div className="relative flex items-center gap-3 text-lg font-semibold tracking-tight">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-inverse-foreground text-base font-semibold text-inverse shadow-sm">
                        {name.charAt(0).toUpperCase()}
                    </div>
                    {name}
                </div>

                <div className="relative max-w-md space-y-4">
                    <p className="text-xs font-medium tracking-[0.2em] text-inverse-foreground/60 uppercase">
                        Panel User
                    </p>
                    <p className="font-heading text-3xl leading-tight font-semibold tracking-tight xl:text-4xl">
                        Kelola Users dan akses aplikasi dari satu panel yang rapi dan aman.
                    </p>
                </div>

                <div className="relative flex items-center gap-2 text-xs text-inverse-foreground/55">
                    <span className="size-1.5 rounded-full bg-inverse-foreground/50" aria-hidden="true" />
                    {name} · Panel User
                </div>
            </aside>

            <main className="flex min-h-svh items-center justify-center px-5 py-10 sm:px-8">
                <div className="animate-page-enter w-full max-w-[400px] space-y-8">
                    <div className="flex items-center gap-2.5 lg:hidden">
                        <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground shadow-xs">
                            {name.charAt(0).toUpperCase()}
                        </div>
                        <div className="grid leading-tight">
                            <span className="text-sm font-semibold tracking-tight">{name}</span>
                            <span className="text-[11px] font-medium text-muted-foreground">Panel User</span>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
                            Masuk sebagai User
                        </h1>
                        <p className="text-sm leading-relaxed text-muted-foreground">
                            Gunakan email dan password User kamu.
                        </p>
                    </div>

                    <Form action="/login" method="post" className="space-y-5">
                        {({ errors, processing }) => (
                            <>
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
                                            autoComplete="email"
                                            autoFocus
                                            placeholder="nama@email.com"
                                            className="pl-10"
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
                                            autoComplete="current-password"
                                            placeholder="Masukkan password"
                                            className="pr-11 pl-10"
                                            aria-invalid={Boolean(errors.password)}
                                            aria-describedby={errors.password ? 'password-error' : undefined}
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

                                <Button type="submit" size="lg" className="w-full" disabled={processing}>
                                    {processing ? (
                                        <>
                                            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />{' '}
                                            Memproses...
                                        </>
                                    ) : (
                                        <>
                                            <LogIn className="size-4" aria-hidden="true" /> Masuk
                                        </>
                                    )}
                                </Button>
                            </>
                        )}
                    </Form>
                </div>
            </main>
        </div>
    );
}
