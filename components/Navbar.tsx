import { PageProps } from "$fresh/server.ts";
import AuthButton from "./AuthButton.tsx";
import { Session } from "../types/auth.ts";

interface NavbarProps {
    session?: Session;
}

export default function Navbar({ session }: NavbarProps) {
    return (
        <nav class="w-full px-8 py-4 bg-white border-b flex items-center justify-between">
            <div class="flex items-center gap-6">
                <a href="/" class="text-2xl font-bold">
                    Your App
                </a>
                {/* Add your other nav links here */}
            </div>
            <AuthButton session={session} />
        </nav>
    );
}
