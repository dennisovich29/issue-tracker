import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import CreateIssueForm from "./CreateIssueForm";

export default async function NewIssuePage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-zinc-50 px-4 dark:bg-black">
      <div className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-sm dark:bg-zinc-900">
        <h1 className="mb-6 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          New Issue
        </h1>
        <CreateIssueForm />
      </div>
    </div>
  );
}
