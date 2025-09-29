import { z } from "zod";

export const noteSchema = z.object({
  title: z.string().min(1, { message: "Title is required." }).max(100),
  content: z.string().optional(),
});

export type NoteFormValues = z.infer<typeof noteSchema>;
