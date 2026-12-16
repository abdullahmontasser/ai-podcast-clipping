// stripe listen --forward-to localhost:3000/api/webhooks/stripe

import { NextResponse } from "next/server";
import Stripe from "stripe";
import { env } from "~/env";
import { db } from "~/server/db";

const stripe = new Stripe(env.STRIPE_SECRET_KEY);

const webhookSecret = env.STRIPE_WEBHOOK_SECRET;

export async function POST(req: Request) {
  try {
    const body = await req.text();
    const signature = req.headers.get("stripe-signature") ?? "";

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (error) {
      console.error("Webhook signature verification failed", error);
      return new NextResponse("Webhook signature verification failed", {
        status: 400,
      });
    }

    if (event.type !== "checkout.session.completed") {
      return new NextResponse(null, { status: 200 });
    }

    const checkout = event.data.object;
    if (checkout.mode !== "payment" || checkout.payment_status !== "paid") {
      return new NextResponse(null, { status: 200 });
    }

    const customerId =
      typeof checkout.customer === "string" ? checkout.customer : null;
    if (!customerId) {
      return new NextResponse("Invalid checkout customer", { status: 400 });
    }

    const completedSession = await stripe.checkout.sessions.retrieve(
      checkout.id,
      { expand: ["line_items"] },
    );
    const lineItems = completedSession.line_items?.data ?? [];
    if (lineItems.length !== 1 || lineItems[0]?.quantity !== 1) {
      return new NextResponse("Invalid checkout items", { status: 400 });
    }

    const priceId = lineItems[0]?.price?.id;
    const creditsToAdd =
      priceId === env.STRIPE_SMALL_CREDIT_PACK
        ? 50
        : priceId === env.STRIPE_MEDIUM_CREDIT_PACK
          ? 150
          : priceId === env.STRIPE_LARGE_CREDIT_PACK
            ? 500
            : 0;
    if (creditsToAdd === 0) {
      return new NextResponse("Unknown credit pack", { status: 400 });
    }

    await db.$transaction([
      db.processedStripeEvent.create({ data: { id: event.id } }),
      db.user.update({
        where: { stripeCustomerId: customerId },
        data: { credits: { increment: creditsToAdd } },
      }),
    ]);

    return new NextResponse(null, { status: 200 });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return new NextResponse(null, { status: 200 });
    }
    console.error("Error processing webhook:", error);
    return new NextResponse("Webhook error", { status: 500 });
  }
}
