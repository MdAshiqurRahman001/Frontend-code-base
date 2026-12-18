import { SubscriptionOffer } from "@/types";

/** One plan card, built from a server subscription offer. */
export interface PlanCardItem {
  id: string;
  name: string;
  price: number;
  /** e.g. "30 days" (offer duration is in days, see Admin plan form). */
  periodLabel: string;
  features: string[];
}

export const toPlanCard = (o: SubscriptionOffer): PlanCardItem => ({
  id: o.id,
  name: o.planName,
  price: o.price,
  periodLabel: `${o.duration} ${o.duration === 1 ? "day" : "days"}`,
  features: o.facilities ?? [],
});
