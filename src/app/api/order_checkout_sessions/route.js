import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { stripe } from "@/lib/stripe";

export async function POST(req) {
  try {
    if (!process.env.STRIPE_SECRET_KEY) {
      return NextResponse.json(
        { error: "STRIPE_SECRET_KEY is not configured on client." },
        { status: 500 }
      );
    }

    const headersList = await headers();
    const origin = headersList.get("origin") || "http://localhost:3000";
    const body = await req.json().catch(() => ({}));

    const orderId = String(body?.orderId || "").trim();
    const pizzaTitle = String(body?.pizzaTitle || "PizzaHub Order").trim();
    const quantity = Math.max(1, Number(body?.quantity) || 1);
    const unitPrice = Number(body?.unitPrice);
    const email = String(body?.email || "").trim().toLowerCase();

    if (!orderId || Number.isNaN(unitPrice) || unitPrice <= 0) {
      return NextResponse.json(
        { error: "Valid orderId and unitPrice are required." },
        { status: 400 }
      );
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: pizzaTitle,
            },
            unit_amount: Math.round(unitPrice * 100),
          },
          quantity,
        },
      ],
      ...(email ? { customer_email: email } : {}),
      metadata: {
        type: "order",
        orderId,
        email,
      },
      success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}&type=order&order_id=${encodeURIComponent(orderId)}`,
      cancel_url: `${origin}/orders?payment=canceled`,
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Failed to create checkout session." },
      { status: err.statusCode || 500 }
    );
  }
}