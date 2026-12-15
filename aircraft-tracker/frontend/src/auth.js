export function saveLogin(data) {
  localStorage.setItem("token", data.token);
  localStorage.setItem("username", data.username);
  localStorage.setItem("role", data.role);
}

export function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("username");
  localStorage.removeItem("role");
}

export const isLoggedIn = () => !!localStorage.getItem("token");
export const getUsername = () => localStorage.getItem("username");
export const getRole = () => localStorage.getItem("role");
export const canEdit = () => ["admin", "engineer"].includes(getRole());
export const isAdmin = () => getRole() === "admin";