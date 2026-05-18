import { PageProps } from "$fresh/server.ts";
import { AppState } from "../types/auth.ts";
import Navbar from "../components/Navbar.tsx";

export default function Home(props: PageProps<any, AppState>) {
  return (
    <>
      <Navbar sessionId={props.state.sessionId} />
      <div class="px-4 py-8 mx-auto bg-[#86efac]">
        <div class="max-w-screen-md mx-auto flex flex-col items-center justify-center">
          <img
            class="my-6"
            src="/logo.svg"
            width="128"
            height="128"
            alt="the Fresh logo: a sliced lemon dripping with juice"
          />
          <h1 class="text-4xl font-bold">Welcome to Fresh</h1>
          <p class="my-4 text-xl">
            {props.state.sessionId ? "You are logged in!" : "You are NOT logged in. Try signing in with Google."}
          </p>
        </div>
      </div>
    </>
  );
}
