"use client";

import { deleteNote } from "@/app/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Note } from "@/lib/types";
import { format } from "date-fns";
import { FileUp, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { NoteDialog } from "./note-dialog";
import { UploadDialog } from "./upload-dialog";

export function NoteCard({ note }: { note: Note }) {
  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this note?")) return;

    const result = await deleteNote(note.id);
    if (result.success) {
      toast.success(result.message);
    } else {
      toast.error(result.message);
    }
  };

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle>{note.title}</CardTitle>
        <CardDescription>
          Last updated: {format(new Date(note.updated_at), "PPP")}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
        <p className="text-sm text-muted-foreground whitespace-pre-wrap">
          {note.content}
        </p>
        {note.file_url && (
          <a
            href={note.file_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-500 hover:underline mt-4 block text-sm"
          >
            View Attached File
          </a>
        )}
      </CardContent>
      <CardFooter className="flex justify-between">
        <div className="flex gap-2">
          <NoteDialog note={note}>
            <Button variant="outline" size="sm">
              Edit
            </Button>
          </NoteDialog>
          <Button variant="ghost" size="sm" onClick={handleDelete}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
        <UploadDialog noteId={note.id}>
          <Button variant="outline" size="sm">
            <FileUp className="h-4 w-4" />
          </Button>
        </UploadDialog>
      </CardFooter>
    </Card>
  );
}
