const BASE_URL =
  process.env.NEXT_PUBLIC_SERVER_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8000";

function getAuthHeaders() {
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("pizzahub_token")
      : null;

  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export const checkoutVerify = async (sessionId) => {
  const response = await fetch(`${BASE_URL}/payments/checkout-verify`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ sessionId }),
  });
  return response.json();
};

export const orderCheckoutVerify = async (sessionId, orderId) => {
  const response = await fetch(`${BASE_URL}/payments/order-verify`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ sessionId, orderId }),
  });
  return response.json();
};