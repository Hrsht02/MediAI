export interface User {
  email: string;
  password: string;
}

const STORAGE_KEY = "mediai_users";
const SESSION_KEY = "mediai_session";

function getUsers(): User[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
}

function saveUsers(users: User[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

export function signup(email: string, password: string): { success: boolean; message: string } {
  const users = getUsers();
  const exists = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (exists) {
    return { success: false, message: "An account with this email already exists." };
  }
  users.push({ email: email.toLowerCase(), password });
  saveUsers(users);
  setSession(email);
  return { success: true, message: "Account created successfully!" };
}

export function login(email: string, password: string): { success: boolean; message: string } {
  const users = getUsers();
  const user = users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
  );
  if (!user) {
    return { success: false, message: "Invalid email or password." };
  }
  setSession(email);
  return { success: true, message: "Logged in successfully!" };
}

export function setSession(email: string) {
  localStorage.setItem(SESSION_KEY, email);
}

export function getSession(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(SESSION_KEY);
}

export function logout() {
  localStorage.removeItem(SESSION_KEY);
}
