"use server";

import { NoteFormValues } from "@/lib/schemas";
import { createSession, deleteSession, getAuthToken } from "@/lib/session";
import { Note } from "@/lib/types";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

const API_URL = process.env.GO_API_BASE_URL;

export async function loginAction(values: any) {
  try {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || "Login failed");
    }

    // On successful login, create the session cookie
    await createSession(
      data.user.id,
      data.user.email,
      data.tokens.access.token
    );
  } catch (error: any) {
    return { success: false, message: error.message };
  }
  // Redirect to home page after successful login
  redirect("/");
}

export async function registerAction(values: any) {
  try {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || "Registration failed");
    }

    // On successful registration, create the session cookie
    await createSession(
      data.user.id,
      data.user.email,
      data.tokens.access.token
    );
  } catch (error: any) {
    return { success: false, message: error.message };
  }
  // Redirect to home page after successful registration
  redirect("/");
}

export async function logoutAction() {
  await deleteSession();
}

// --- UPDATED: Note Actions ---

const getHeaders = async () => {
  const token = await getAuthToken();
  if (!token) {
    throw new Error("User not authenticated");
  }
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
};

export async function getNotes(): Promise<Note[]> {
  try {
    const headers = await getHeaders();
    const res = await fetch(`${API_URL}/notes`, {
      method: "GET",
      headers: headers,
      cache: "no-store",
    });

    if (!res.ok) throw new Error("Failed to fetch notes");
    const notes = await res.json();
    return notes.data || [];
  } catch (error) {
    console.error("getNotes Error:", error);
    return [];
  }
}

export async function createOrUpdateNote(
  data: NoteFormValues,
  noteId?: string
) {
  const url = noteId ? `${API_URL}/notes/${noteId}` : `${API_URL}/notes`;
  const method = noteId ? "PATCH" : "POST";

  try {
    const headers = await getHeaders();
    const res = await fetch(url, {
      method: method,
      headers: headers,
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || "Failed to save note");
    }

    revalidatePath("/");
    return {
      success: true,
      message: `Note successfully ${noteId ? "updated" : "created"}!`,
    };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

export async function deleteNote(noteId: string) {
  try {
    const headers = await getHeaders();
    const res = await fetch(`${API_URL}/notes/${noteId}`, {
      method: "DELETE",
      headers: headers,
    });

    if (!res.ok && res.status !== 204) {
      const errorData = await res.json();
      throw new Error(errorData.message || "Failed to delete note");
    }

    revalidatePath("/");
    return { success: true, message: "Note deleted successfully!" };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

export async function uploadFile(noteId: string, formData: FormData) {
  try {
    const token = await getAuthToken();
    if (!token) throw new Error("User not authenticated");

    const res = await fetch(`${API_URL}/notes/${noteId}/upload`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || "Failed to upload file");
    }

    revalidatePath("/");
    return { success: true, message: "File uploaded successfully!" };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}
