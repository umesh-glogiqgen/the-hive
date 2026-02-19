import { redirect } from "next/navigation";

// /client → /clients (permanent redirect)
export default function ClientRedirect() {
  redirect("/clients");
}
