import { FreshContext } from "$fresh/server.ts";
import { Session } from "../../types/auth.ts";

interface State {
    session?: Session;
}

export async function handler(
    req: Request,
    ctx: FreshContext<State>
) {
    // Check if user is authenticated
    if (!ctx.state.session?.user) {
        return new Response("Unauthorized", {
            status: 401,
            headers: {
                "Location": "/api/auth/signin",
            },
        });
    }

    return await ctx.next();
}