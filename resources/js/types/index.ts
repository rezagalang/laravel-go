export type User = {
    id: number;
    name: string;
    email: string;
    email_verified_at: string | null;
    created_at: string;
};

export type Auth = {
    role: string;
    can: {
        manageUsers: boolean;
    };
};

export type SharedProps = {
    name: string;
    user: { name: string; email: string } | null;
    auth: Auth;
};
