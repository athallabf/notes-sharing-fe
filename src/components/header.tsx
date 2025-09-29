import { logoutAction } from "@/app/actions"; // <--- Import logoutAction
import { getSession } from "@/lib/session";
import Link from "next/link";
import { NoteDialog } from "./note-dialog";
import { Button } from "./ui/button";

export async function Header() {
  const session = await getSession();

  return (
    <header className="container mx-auto max-w-4xl p-4 md:p-8 flex items-center justify-between">
      <Link href="/" className="text-3xl font-bold">
        Notes Sharing
      </Link>
      <nav>
        {session ? (
          <div className="flex items-center gap-4">
            <p className="text-sm text-muted-foreground">
              Welcome, {session.email}
            </p>
            <NoteDialog>
              <Button>Create Note</Button>
            </NoteDialog>
            <form action={logoutAction}>
              <Button variant="outline" type="submit">
                Logout
              </Button>
            </form>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <Button asChild variant="ghost">
              <Link href="/login">Login</Link>
            </Button>
            <Button asChild>
              <Link href="/register">Sign Up</Link>
            </Button>
          </div>
        )}
      </nav>
    </header>
  );
}
