const API_URL = "http://localhost:5000/api";

export const getTickets = async (params = {}) => {
  const query = new URLSearchParams(params);

  const response = await fetch(`${API_URL}/tickets?${query}`);

  if (!response.ok) {
    throw new Error("Failed to fetch tickets");
  }

  return response.json();
};

export const getUsers = async () => {
  const response = await fetch(`${API_URL}/users`);

  if (!response.ok) {
    throw new Error("Failed to fetch users");
  }

  return response.json();
};

export const getTicketById = async (id) => {
  const response = await fetch(`${API_URL}/tickets/${id}`);

  if (!response.ok) {
    throw new Error("Failed to fetch ticket details");
  }

  return response.json();
};

export const updateTicket = async (id, data) => {
  const response = await fetch(`${API_URL}/tickets/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const result = await response.json();

  return {
    status: response.status,
    ...result,
  };
};
