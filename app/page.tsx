import { redirect } from "next/navigation";

export default function Home() {
  // Redirect ไปยังหน้า login
  redirect("/login");
}
