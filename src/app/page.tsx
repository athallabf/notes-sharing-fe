import { getNotes } from "@/app/actions";
import { NoteCard } from "@/components/note-card";

export default async function HomePage() {
  const notes = await getNotes();

  return (
    <main className="container mx-auto max-w-4xl px-4 md:px-8">
      {notes.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {notes.map((note) => (
            <NoteCard key={note.id} note={note} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 border-2 border-dashed rounded-lg">
          <h2 className="text-xl font-semibold">No notes yet</h2>
          <p className="text-muted-foreground mt-2">
            Create your first note to get started.
          </p>
        </div>
      )}
    </main>
  );
}
