import { collection, getDocs } from "firebase/firestore";
import { db } from "../src/firebase/firebase-server";

export async function getCampaignStats() {

    const snapshot =
        await getDocs(
            collection(db, "campaign_logs")
        );

    let sent = 0;
    let opens = 0;
    let clicks = 0;

    const campaignsMap = {};

    snapshot.forEach((doc) => {

        const data = doc.data();

        // KPIs generales
        if (data.type === "sent") sent++;
        if (data.type === "open") opens++;
        if (data.type === "click") clicks++;

        // stats por campaña
        if (!campaignsMap[data.campaignId]) {

            campaignsMap[data.campaignId] = {
                campaignId: data.campaignId,
                campaignName:
                    data.campaignName || "Sin nombre",
                sent: 0,
                opens: 0,
                clicks: 0,
            };
        }

        if (data.type === "sent")
            campaignsMap[data.campaignId].sent++;

        if (data.type === "open")
            campaignsMap[data.campaignId].opens++;

        if (data.type === "click")
            campaignsMap[data.campaignId].clicks++;
    });

    return {
        totalSent: sent,
        totalOpens: opens,
        totalClicks: clicks,

        openRate:
            sent > 0
                ? ((opens / sent) * 100).toFixed(1)
                : 0,

        clickRate:
            sent > 0
                ? ((clicks / sent) * 100).toFixed(1)
                : 0,

        campaigns:
            Object.values(campaignsMap),
    };
}