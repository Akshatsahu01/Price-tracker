import scraperQueue from "./queues/scraper.queue.js";
let URL="https://www.amazon.in/Frother-Electric-Rechargeable-Machine-Warranty/dp/B0FRZ6VY36/ref=pd_ci_mcx_mh_mcx_views_0_image?pd_rd_w=In8tq&content-id=amzn1.sym.41279fa1-dd23-4c70-9745-af6d0ebf3670%3Aamzn1.symc.30e3dbb4-8dd8-4bad-b7a1-a45bcdbc49b8&pf_rd_p=41279fa1-dd23-4c70-9745-af6d0ebf3670&pf_rd_r=TG4X6XVAMPSG6W5YFHS8&pd_rd_wg=IJzdM&pd_rd_r=28e22b03-d874-43ea-bbdc-d555e83ea8f6&pd_rd_i=B0FRZ6VY36"

const addTestJob = async () => {
  const job = await scraperQueue.add("test-scraping", {
    productUrl: URL,
    store: "amazon",
  });

  console.log("Job added:", job.id);

  await scraperQueue.close();
};

addTestJob();