import { AlertCircle } from 'lucide-react';

interface Props {
    error: {
        status: number;
        message: string;
    };
}

export default function Error({ error }: Props) {
    return (
        <div className="flex min-h-svh items-center justify-center bg-background px-6 py-12 text-foreground">
            <main className="flex w-full max-w-md flex-col items-center gap-4 text-center">
                <div className="flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
                    <AlertCircle className="size-6" aria-hidden="true" />
                </div>
                <div className="space-y-2">
                    <p className="font-heading text-4xl font-semibold tracking-tight tabular-nums">{error.status}</p>
                    <p className="text-sm leading-relaxed text-muted-foreground">{error.message}</p>
                </div>
            </main>
        </div>
    );
}
