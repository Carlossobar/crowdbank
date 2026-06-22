import { Hono } from "npm:hono";
import { getBanks, getRecentReports, getAverageUXScores, getBenefits } from "../utils/db.ts";

const rankings = new Hono();

// GET /api/rankings
rankings.get("/", async (c) => {
  try {
    const banks = await getBanks();
    // For stability, we fetch incidents from the last 30 days (43200 minutes)
    const recentReports = await getRecentReports(43200); 

    // Get UX averages for all banks
    const uxData = await Promise.all(
      banks.map(async (b) => {
        const averages = await getAverageUXScores(b.id);
        return { bankId: b.id, averages };
      })
    );

    // Quick mapping of reports (Stability)
    const reportCounts = new Map<string, number>();
    for (const r of recentReports) {
      reportCounts.set(r.bank_id, (reportCounts.get(r.bank_id) || 0) + 1);
    }

    // Get current month benefits
    const currentDate = new Date();
    const allBenefits = await getBenefits(undefined, currentDate.getMonth() + 1, currentDate.getFullYear());
    
    // Quick mapping of benefits
    const benefitCounts = new Map<string, number>();
    const benefitsByCategory = new Map<string, Record<string, number>>();
    
    for (const b of allBenefits) {
      benefitCounts.set(b.bank_id, (benefitCounts.get(b.bank_id) || 0) + 1);
      
      const bankCategories = benefitsByCategory.get(b.bank_id) || {};
      bankCategories[b.category] = (bankCategories[b.category] || 0) + 1;
      benefitsByCategory.set(b.bank_id, bankCategories);
    }

    const compiledBanks = banks.map((bank) => {
      const ux = uxData.find((u) => u.bankId === bank.id)?.averages;
      
      // Ranking 1: Stability (Fewer reports is better)
      const stabilityScore = reportCounts.get(bank.id) || 0;

      // Ranking 2: Price (Fair Price Average, higher is better)
      const priceScore = ux?.fair_price_avg || 0;

      // Ranking 3: Service (Global Weighting: Quality + Usability + Unsubscribe)
      const serviceScore = ux 
        ? ((ux.quality_of_service_avg + ux.usability_avg + ux.unsubscribe_ease_avg) / 3) 
        : 0;

      // Ranking 4: Benefits (Total count of benefits this month, higher is better)
      const benefitsScore = benefitCounts.get(bank.id) || 0;
      const categoriesScore = benefitsByCategory.get(bank.id) || {};

      return {
        id: bank.id,
        name: bank.name,
        logo_url: bank.logo_url,
        scores: {
          stability_incidents: stabilityScore,
          fair_price: priceScore,
          global_service: Math.round(serviceScore * 10) / 10,
          benefits: benefitsScore,
          benefits_by_category: categoriesScore,
        }
      };
    });

    // Separate into 4 sorted lists
    const stabilityRanking = [...compiledBanks].sort((a, b) => a.scores.stability_incidents - b.scores.stability_incidents);
    const priceRanking = [...compiledBanks].sort((a, b) => b.scores.fair_price - a.scores.fair_price);
    const serviceRanking = [...compiledBanks].sort((a, b) => b.scores.global_service - a.scores.global_service);
    const benefitsRanking = [...compiledBanks].sort((a, b) => b.scores.benefits - a.scores.benefits);

    return c.json({
      status: "success",
      data: {
        stability: stabilityRanking,
        price: priceRanking,
        service: serviceRanking,
        benefits: benefitsRanking,
      }
    });

  } catch (error) {
    console.error("Error generating rankings:", error);
    return c.json({ status: "error", message: "Failed to generate rankings" }, 500);
  }
});

export default rankings;
