import { Session } from "../types/auth.ts";

interface AuthButtonProps {
    session?: Session;
}

export default function AuthButton({ session }: AuthButtonProps) {
    return (
        <div>
            {session?.user ? (
                <div class="flex items-center gap-2">
                    <img
                        src={session.user.picture}
                        alt={session.user.name}
                        class="w-8 h-8 rounded-full"
                    />
                    <span>{session.user.name}</span>
                    <a
                        href="/api/auth/signout"
                        class="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
                    >
                        Sign Out
                    </a>
                </div>
            ) : (
                <a
                    href="/api/auth/signin"
                    class="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
                >
                    Sign in with Google
                </a>
            )}
        </div>
    );
}