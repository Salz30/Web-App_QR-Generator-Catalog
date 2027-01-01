import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { Builder } from "@/views/Builder";

export const dynamic = "force-dynamic";

export default async function BuilderPage({
  searchParams,
}: {
  searchParams: { edit?: string };
}) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  return <Builder editId={searchParams.edit} />;
}
