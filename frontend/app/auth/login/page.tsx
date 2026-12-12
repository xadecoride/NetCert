import { redirect } from "next/navigation";

// Токенная авторизация: единый экран /auth (логин по email удалён).
export default function LoginPage() {
  redirect("/auth");
}
