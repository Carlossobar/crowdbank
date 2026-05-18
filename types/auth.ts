export interface GoogleUser {
    id: string;
    email: string;
    name: string;
    picture: string;
}

export interface Session {
    user?: GoogleUser;
    accessToken?: string;
    refreshToken?: string;
}