import { useCallback, useEffect, useState } from 'react';

export type Theme = 'light' | 'dark' | 'system';

function readTheme(): Theme {
    if (typeof window === 'undefined') {
        return 'system';
    }

    const stored = localStorage.getItem('theme');

    return stored === 'light' || stored === 'dark' || stored === 'system' ? stored : 'system';
}

function apply(theme: Theme) {
    const dark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', dark);
}

export function useTheme() {
    const [theme, setTheme] = useState<Theme>(readTheme);

    useEffect(() => {
        apply(theme);

        const media = window.matchMedia('(prefers-color-scheme: dark)');
        const sync = () => apply(theme);
        media.addEventListener('change', sync);

        return () => media.removeEventListener('change', sync);
    }, [theme]);

    const update = useCallback((next: Theme) => {
        localStorage.setItem('theme', next);
        setTheme(next);
        apply(next);
    }, []);

    return { theme, update };
}
