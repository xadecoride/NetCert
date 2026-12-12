import { redirect } from "next/navigation";

// Токенная авторизация: единый экран /auth (регистрация по email удалена).
export default function RegisterPage() {
  redirect("/auth");
}
