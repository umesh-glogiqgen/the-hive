import { redirect } from "next/navigation";
export const dynamic = "force-dynamic";

// /client → /clients (permanent redirect)
export default function ClientRedirect() {
  redirect("/clients");
}
