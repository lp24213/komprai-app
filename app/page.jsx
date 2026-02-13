"use client"

import { Hero } from "@/components/home/Hero"
import { CategoryGrid } from "@/components/home/CategoryGrid"
import { DailyOffers } from "@/components/home/DailyOffers"
import { FeaturedStores } from "@/components/home/FeaturedStores"
import { FastDelivery } from "@/components/home/FastDelivery"
import { HowItWorks } from "@/components/home/HowItWorks"
import { Testimonials } from "@/components/home/Testimonials"

export default function Home() {
  return (
    <div className="flex flex-col">
      <Hero />
      <CategoryGrid />
      <DailyOffers />
      <FeaturedStores />
      <FastDelivery />
      <HowItWorks />
      <Testimonials />
    </div>
  )
}
