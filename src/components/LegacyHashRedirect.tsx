"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function LegacyHashRedirect() {
  const router = useRouter();

  useEffect(() => {
    const hash = window.location.hash.replace(/^#\/?/, "");
    if (!hash) return;

    const [pathPart, queryPart] = hash.split("?");
    const parts = pathPart.split("/");

    if (parts[0] === "katalog" && parts[1]) {
      router.replace(`/katalog/${parts[1]}${queryPart ? `?${queryPart}` : ""}`);
    } else if (parts[0] === "dashboard") {
      router.replace("/dashboard");
    } else if (parts[0] === "buat") {
      router.replace(`/buat${queryPart ? `?${queryPart}` : ""}`);
    } else if (parts[0] === "login") {
      router.replace("/login");
    } else if (parts[0] === "register") {
      router.replace("/register");
    }
  }, [router]);

  return null;
}
