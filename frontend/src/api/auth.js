import apiClient from "./client";

// Send email and password to the backend
export async function loginUser(email, password) {

  const response = await apiClient.post(
    "/auth/login",
    {
      email,
      password,
    }
  );

  return response.data;

}


// Get the currently logged-in user's information
export async function getCurrentUser() {

  const response = await apiClient.get(
    "/auth/me"
  );

  return response.data;

}
export async function updateProfile(full_name) {

  const response = await apiClient.patch(
    "/auth/profile",
    {
      full_name
    }
  );

  return response.data;

}
export async function changePassword(
  current_password,
  new_password
) {

  const response = await apiClient.patch(
    "/auth/change-password",
    {
      current_password,
      new_password
    }
  );

  return response.data;

}