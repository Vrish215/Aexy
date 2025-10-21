import Link from "next/link";
import { MessageSquareHeart } from "lucide-react";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2">
      <MessageSquareHeart className="h-6 w-6 text-primary" />
      <span className="font-headline text-xl font-bold text-primary">Aexy</span>
    </Link>
  );
}
