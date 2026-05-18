import { PageProps } from "$fresh/server.ts";

export default function AdminPage(props: PageProps) {
  return (
    <div class="p-4 mx-auto max-w-screen-md">
      <h1 class="text-2xl font-bold">Admin Dashboard</h1>
      <p class="mt-4">Welcome to the protected admin area!</p>
    </div>
  );
}
