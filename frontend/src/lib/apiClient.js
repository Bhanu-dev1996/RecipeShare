const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000/api/v1").replace(
  /\/$/,
  ""
);

async function apiRequest(path, { method = "GET", body, token, signal } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.error?.message || data?.detail || `Request failed (${res.status})`;
    const err = new Error(msg);
    err.status = res.status;
    err.code = data?.error?.code;
    throw err;
  }
  return data;
}

export const apiClient = {
  health: () => apiRequest("/health"),
  listCuisines: () => apiRequest("/cuisines"),
  listCategories: () => apiRequest("/categories"),
  listRecipes: (params = {}, options = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") qs.set(k, String(v));
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return apiRequest(`/recipes${suffix}`, options);
  },
  getRecipe: (slugOrId, token) => apiRequest(`/recipes/${encodeURIComponent(slugOrId)}`, { token }),
  createRecipe: (payload, token) => apiRequest("/recipes", { method: "POST", body: payload, token }),
  updateRecipe: (id, payload, token) =>
    apiRequest(`/recipes/${id}`, { method: "PATCH", body: payload, token }),
  publishRecipe: (id, token) => apiRequest(`/recipes/${id}/publish`, { method: "POST", token }),
  deleteRecipe: (id, token) => apiRequest(`/recipes/${id}`, { method: "DELETE", token }),
  registerRecipeImage: (id, payload, token) =>
    apiRequest(`/recipes/${id}/images`, { method: "POST", body: payload, token }),

  getMe: (token) => apiRequest("/me", { token }),
  listFeaturedProfiles: (limit = 4) =>
    apiRequest(`/profiles?featured=true&limit=${encodeURIComponent(limit)}`),
  checkUsername: (username) =>
    apiRequest(`/profiles/check-username?username=${encodeURIComponent(username)}`),
  updateMyProfile: (payload, token) =>
    apiRequest("/profiles/me", { method: "PATCH", body: payload, token }),
  getMyRecipes: (token) => apiRequest("/me/recipes", { token }),
  getMySavedRecipes: (token) => apiRequest("/me/saved-recipes", { token }),
  getProfile: (username) => apiRequest(`/profiles/${encodeURIComponent(username)}`),
  getProfileRecipes: (username) => apiRequest(`/profiles/${encodeURIComponent(username)}/recipes`),
  getProfileFollowers: (username) =>
    apiRequest(`/profiles/${encodeURIComponent(username)}/followers`),
  getProfileFollowing: (username) =>
    apiRequest(`/profiles/${encodeURIComponent(username)}/following`),

  likeRecipe: (id, token) => apiRequest(`/recipes/${id}/like`, { method: "PUT", token }),
  unlikeRecipe: (id, token) => apiRequest(`/recipes/${id}/like`, { method: "DELETE", token }),
  saveRecipe: (id, token) => apiRequest(`/recipes/${id}/save`, { method: "PUT", token }),
  unsaveRecipe: (id, token) => apiRequest(`/recipes/${id}/save`, { method: "DELETE", token }),
  listComments: (id) => apiRequest(`/recipes/${id}/comments`),
  createComment: (id, body, token) =>
    apiRequest(`/recipes/${id}/comments`, { method: "POST", body: { body }, token }),
  deleteComment: (commentId, token) =>
    apiRequest(`/comments/${commentId}`, { method: "DELETE", token }),
  followProfile: (profileId, token) =>
    apiRequest(`/profiles/${profileId}/follow`, { method: "PUT", token }),
  unfollowProfile: (profileId, token) =>
    apiRequest(`/profiles/${profileId}/follow`, { method: "DELETE", token }),

  submitReport: (payload, token) => apiRequest("/reports", { method: "POST", body: payload, token }),
  listAdminReports: (token) => apiRequest("/admin/reports", { token }),
  resolveAdminReport: (reportId, decision, reason, token) =>
    apiRequest(`/admin/reports/${reportId}/resolve`, {
      method: "POST",
      body: { decision, reason },
      token,
    }),
  hideContent: (type, id, reason, token) =>
    apiRequest(`/admin/content/${type}/${id}/hide`, { method: "POST", body: { reason }, token }),
  restoreContent: (type, id, reason, token) =>
    apiRequest(`/admin/content/${type}/${id}/restore`, { method: "POST", body: { reason }, token }),

  createSupportTicket: (payload, token) =>
    apiRequest("/support/tickets", { method: "POST", body: payload, token }),
  trackSupportTicket: (reference, email) =>
    apiRequest(
      `/support/tickets/track?reference=${encodeURIComponent(reference)}&email=${encodeURIComponent(
        email
      )}`
    ),
  listMySupportTickets: (token) => apiRequest("/support/tickets/me", { token }),
  listAdminSupportTickets: (token) => apiRequest("/admin/support/tickets", { token }),
  updateAdminSupportTicket: (ticketId, payload, token) =>
    apiRequest(`/admin/support/tickets/${ticketId}`, { method: "PATCH", body: payload, token }),
};
