import BoostListing from '@/components/boost-terms-and-ppc/BoostListing'
import BoostMandatory from '@/components/boost-terms-and-ppc/BoostMandatory'
import BoostPpce from '@/components/boost-terms-and-ppc/BoostPpce'
import BoostPricing from '@/components/boost-terms-and-ppc/BoostPricing'
import BoostPromotion from '@/components/boost-terms-and-ppc/BoostPromotion'
import CreatorBoost from '@/components/boost-terms-and-ppc/CreatorBoost'
import CreatorsPpc from '@/components/boost-terms-and-ppc/CreatorsPpc'
import Hero from '@/components/boost-terms-and-ppc/Hero'
import ListingPpc from '@/components/boost-terms-and-ppc/ListingPpc'
import PayPerClick from '@/components/boost-terms-and-ppc/PayPerClick'
import PpcPromotion from '@/components/boost-terms-and-ppc/PpcPromotion'
import PromotionBudget from '@/components/boost-terms-and-ppc/PromotionBudget'
import React from 'react'
import { buildPageMetadata } from '@/lib/seo/pageMetadata'
import { translate } from '@/lib/i18n'

export async function generateMetadata({ locale = 'en' } = {}) {
  return buildPageMetadata({ pageId: 'boost-terms-and-ppc', locale })
}

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000').replace(/\/$/, '')

const getBoostTerms = async (languageCode) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/boost-terms?language=${encodeURIComponent(languageCode)}`, { next: { revalidate: 60 } })
    if (!response.ok) return null
    const payload = await response.json()
    return payload.data || null
  } catch {
    return null
  }
}

async function page({ locale = 'en' } = {}) {
  let contentLocale = locale || 'en'
  let content = await getBoostTerms(contentLocale)

  // অন্য ভাষা না পাওয়া গেলে English দেখাবে
  if (!content && contentLocale !== 'en') {
    contentLocale = 'en'
    content = await getBoostTerms(contentLocale)
  }

  if (!content) {
    return <main className="mx-auto max-w-4xl px-6 py-20"><p>{translate(locale, 'staticPage.unavailable.boost-terms-and-ppc')}</p></main>
  }

  return (
    <main className='min-h-screen bg-white dark:bg-[#0F0F0E]'>
      <Hero data={content.hero} updatedAt={content.updatedAt} locale={contentLocale} />
      <div className="max-w-5xl mx-auto  px-4 ">
        <BoostPromotion data={content.boostPromotion} locale={contentLocale} />
        <BoostListing data={content.boostListing} />
        <CreatorBoost data={content.creatorBoost} locale={contentLocale} />
        <BoostPpce data={content.boostVsPpc} locale={contentLocale} />
        <BoostMandatory data={content.boostMandatory} locale={contentLocale} />
        <PromotionBudget data={content.promotionBudget} locale={contentLocale} />
        <PayPerClick data={content.payPerClick} locale={contentLocale} />
        <PpcPromotion data={content.ppcPromotion} />
        <ListingPpc data={content.listingPpc} />
        <CreatorsPpc data={content.creatorsPpc} locale={contentLocale} />
        <BoostPricing data={content.pricing} businessValues={content.businessValues} locale={contentLocale} />
      </div>
    </main>
  )
}

export default page