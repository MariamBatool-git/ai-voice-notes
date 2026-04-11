import { API_URL } from "@/constants/api";
import { CreateNotePayload, UpdateNotePayload } from "@/types/api";

async function request(path: string, options: RequestInit = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const text = await res.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!res.ok) {
    //console.log("⬅️ Response:", res.status, data);
    throw new Error(data?.message || data?.error || `API request failed with ${res.status}`);
  }

  return data;
}

async function uploadAudioRequest(formData: FormData) {
  const res = await fetch(`${API_URL}/upload`, {
    method: 'POST',
    body: formData,
    headers: {
      Accept: "application/json"
    }
  })

  const text = await res.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!res.ok) {
    //console.log("⬅️ Response:", res.status, data);
    throw new Error(data?.message || data?.error || `API request failed with ${res.status}`);
  }

  return data;
}


export const api = {
  login: (email: string, password: string) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: email,
        password: password
      }),
    }),

  register: (email: string, password: string) =>
    request("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  uploadAudio: (formData: FormData) => uploadAudioRequest(formData),
  createNote: (note: CreateNotePayload) =>
    request("/notes", {
      method: "POST",
      body: JSON.stringify(note)
    }),
  getAllNotes: () => request("/notes", {
    method: "GET",
  }),
  updateNote: (id: string, note: UpdateNotePayload) => request(`/notes/${id}`, {
    method: "PUT",
    body: JSON.stringify(note)
  }),
  deleteNote: (id: string) => request(`/notes/${id}`, {
    method: "DELETE"
  }),
};
