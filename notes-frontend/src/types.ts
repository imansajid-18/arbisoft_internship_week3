export interface Note {
    id: number;
    title: string;
    description: string;
    created_at: string;
    updated_at: string;
    user: number;
}

export interface UserCredentials {
    username: string;
    password: string;
    email?: string;
    role?: string;
}