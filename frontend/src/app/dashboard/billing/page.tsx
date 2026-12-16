"use client";

import type { VariantProps } from "class-variance-authority";
import { ArrowLeftIcon, CheckIcon } from "lucide-react";
import Link from "next/link";
import { createCheckoutSession, type PriceId } from "~/actions/stripe";
import { Badge } from "~/components/ui/badge";
import { Button, type buttonVariants } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { cn } from "~/lib/utils";

interface PricingPlan {
  title: string;
  price: string;
  description: string;
  features: string[];
  buttonText: string;
  buttonVariant: VariantProps<typeof buttonVariants>["variant"];
  isPopular?: boolean;
  savePercentage?: string;
  priceId: PriceId;
}

const plans: PricingPlan[] = [
  {
    title: "Small Pack",
    price: "$9.99",
    description: "For occasional podcast episodes",
    features: ["50 credits", "No expiration", "Download all clips"],
    buttonText: "Buy 50 credits",
    buttonVariant: "outline",
    priceId: "small",
  },
  {
    title: "Medium Pack",
    price: "$24.99",
    description: "For weekly shows and regular creators",
    features: ["150 credits", "No expiration", "Download all clips"],
    buttonText: "Buy 150 credits",
    buttonVariant: "default",
    isPopular: true,
    savePercentage: "Save 17%",
    priceId: "medium",
  },
  {
    title: "Large Pack",
    price: "$69.99",
    description: "For podcast studios and production teams",
    features: ["500 credits", "No expiration", "Download all clips"],
    buttonText: "Buy 500 credits",
    buttonVariant: "outline",
    isPopular: false,
    savePercentage: "Save 30%",
    priceId: "large",
  },
];

function PricingCard({ plan }: { plan: PricingPlan }) {
  return (
    <Card
      className={cn(
        "relative flex flex-col",
        plan.isPopular && "border-primary/60",
      )}
    >
      <CardHeader className="flex-1">
        <div className="flex items-center justify-between gap-2">
          <CardTitle>{plan.title}</CardTitle>
          {plan.isPopular && <Badge variant="default">Popular</Badge>}
        </div>
        <div className="mt-2 flex items-baseline gap-2.5">
          <span className="font-mono text-3xl font-semibold tracking-tight">
            {plan.price}
          </span>
          {plan.savePercentage && (
            <span className="font-mono text-xs font-medium text-primary">
              {plan.savePercentage}
            </span>
          )}
        </div>
        <CardDescription>{plan.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2.5 text-sm text-muted-foreground">
          {plan.features.map((feature, index) => (
            <li key={index} className="flex items-center gap-2.5">
              <CheckIcon className="h-4 w-4 shrink-0 text-primary" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter>
        <form
          action={() => createCheckoutSession(plan.priceId)}
          className="w-full"
        >
          <Button variant={plan.buttonVariant} className="w-full" type="submit">
            {plan.buttonText}
          </Button>
        </form>
      </CardFooter>
    </Card>
  );
}

export default function BillingPage() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col space-y-8 px-4 py-8 sm:px-6 md:py-10">
      <div className="flex items-start gap-4 border-b border-border pb-6">
        <Button variant="outline" size="icon" asChild aria-label="Back to workspace">
          <Link href="/dashboard">
            <ArrowLeftIcon className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-primary">
            Billing
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
            Credit packs
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Purchase one-time credit packs to process episodes. Credits never
            expire.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {plans.map((plan) => (
          <PricingCard key={plan.title} plan={plan} />
        ))}
      </div>

      <div className="rounded-lg border border-border bg-card p-6">
        <h2 className="text-base font-semibold tracking-tight">
          How credits work
        </h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
          <li>
            <strong className="font-medium text-foreground">
              1 credit = 1 minute
            </strong>{" "}
            of podcast processing.
          </li>
          <li>
            The pipeline extracts approximately 1 clip per 5 minutes of podcast
            audio.
          </li>
          <li>Credits never expire and roll over on your account.</li>
          <li>
            Longer episodes require more credits based on total duration.
          </li>
          <li>
            All packages are one-time Stripe purchases with no recurring
            subscription.
          </li>
        </ul>
      </div>
    </div>
  );
}
