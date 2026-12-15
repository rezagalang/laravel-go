import { Monitor, Moon, Sun } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { type Theme, useTheme } from '@/hooks/use-theme';

const themeLabels: Record<Theme, string> = {
    light: 'Terang',
    dark: 'Gelap',
    system: 'Sistem',
};

export default function ThemeToggle() {
    const { theme, update } = useTheme();
    const currentLabel = themeLabels[theme];

    return (
        <DropdownMenu>
            <Tooltip>
                <TooltipTrigger asChild>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="outline"
                            size="icon"
                            aria-label={`Ganti tema, saat ini ${currentLabel}`}
                            className="cursor-pointer border-border/80 bg-card/80 text-muted-foreground shadow-xs transition-[color,background-color,border-color,box-shadow,transform] hover:border-border hover:bg-muted hover:text-foreground active:scale-[0.97] active:bg-muted/70 aria-expanded:bg-muted aria-expanded:text-foreground dark:bg-card/70 dark:hover:bg-muted/70"
                        >
                            <Sun className="size-[18px] dark:hidden" aria-hidden="true" />
                            <Moon className="hidden size-[18px] dark:block" aria-hidden="true" />
                        </Button>
                    </DropdownMenuTrigger>
                </TooltipTrigger>
                <TooltipContent side="bottom" align="end">
                    Ganti tema (saat ini: {currentLabel})
                </TooltipContent>
            </Tooltip>
            <DropdownMenuContent align="end">
                <DropdownMenuLabel>Tampilan</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuRadioGroup value={theme} onValueChange={(value) => update(value as Theme)}>
                    <DropdownMenuRadioItem value="light">
                        <Sun className="size-4" /> Terang
                    </DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="dark">
                        <Moon className="size-4" /> Gelap
                    </DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="system">
                        <Monitor className="size-4" /> Sistem
                    </DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
