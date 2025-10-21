import Link from "next/link";
import { MessageSquareHeart } from "lucide-react";
import { useUser } from "@/firebase";

export function Logo() {
  const { user } = useUser();
  const href = user ? "/dashboard" : "/";
  return (
    <Link href={href} className="flex items-center gap-2">
      <MessageSquareHeart className="h-6 w-6 text-primary" />
      <span className="font-headline text-xl font-bold text-primary">Aexy</span>
    </Link>
  );
}
