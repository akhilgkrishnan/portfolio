---
layout: '@templates/BasePost.astro'
title: 'Cloudflare Workers vs AWS Amplify Basic: Where Should You Deploy for Free?'
seoTitle: 'Cloudflare Workers vs AWS Amplify Basic: Free Plans Compared'
description: 'Compare free hosting, builds, databases and file storage on Cloudflare Workers and AWS Amplify Basic using a real community app and a ₹0 monthly budget.'
keywords: 'Cloudflare Workers vs AWS Amplify, Amplify Basic, free full-stack hosting, Cloudflare D1, free PostgreSQL, Cloudflare R2, GitHub deployments'
section: 'Web Development'
pubDate: 2027-01-01T00:00:00Z
imgSrc: '/assets/images/blogs/cloudflare-vs-amplify-a5c30508.png'
imgAlt: 'Cloudflare Workers and AWS Amplify Basic compared for a zero-cost deployment'
ogImage: '/assets/images/blogs/cloudflare-vs-amplify-social.png'
---

I pushed an update to a community portal and waited for the review site to change. Fourteen minutes later, both review and production were still serving the previous build. When I opened the Cloudflare dashboard, both Workers showed a prompt to connect a Git repository. **Neither build had started.**

The manual deployments took less than a minute each. That solved the immediate problem, but it left me with a question. If I were starting over with a monthly budget of ₹0, would I still choose Cloudflare?

For **Seva Samithy**, a portal for managing donations, receipts and meetings, I'd keep **Cloudflare Workers**. For a new app that needs **PostgreSQL and built-in sign-in** and gets a few bursts of traffic a day, I'd start with **AWS Amplify Basic**. The decision comes down to what the app does between visits.

## What you get for free

I'm comparing Workers Free with the [new Amplify Basic plan](https://aws.amazon.com/amplify/pricing/), which bundles hosting, PostgreSQL, authentication and a data API. AWS lists separate pricing for standalone Amplify Hosting. Check which product your console shows before using these numbers.

| Resource | Cloudflare Workers Free | AWS Amplify Basic |
| --- | --- | --- |
| Static delivery | Unlimited free static asset requests when served directly | 1 million CDN requests and 100 GB of transfer per month |
| Builds | 3,000 build minutes per month | Builds and server rendering share 5 vCPU-hours and 400 GB-hours of memory per month |
| Backend | 100,000 Worker requests per day, 10 ms of CPU time per invocation | 100 backend capacity unit hours per backend per month |
| Database | SQLite through D1, 500 MB per database, 5 GB total | PostgreSQL, 1 GB per backend |
| Database usage | 5 million rows read and 100,000 rows written per day | Database, authentication and data API share backend compute |
| Uploaded files | R2 Standard includes 10 GB-months plus operation allowances | S3 is priced separately |

The Cloudflare figures come from its [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/), [build limits](https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/), [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/), [database limits](https://developers.cloudflare.com/d1/platform/limits/) and [R2 pricing](https://developers.cloudflare.com/r2/pricing/). These are recurring allowances as of January 2027. I've excluded promotional credits.

## How a status check can use up a free backend

Imagine a treasurer leaves the payment dashboard open all day. It checks for incoming payments every 30 seconds. Assume each check reaches the backend and makes one request.

On Cloudflare, that tab makes **2,880 requests a day**, about 2.9% of the daily Worker allowance. The database query matters too. If each check scans 2,000 rows, that one tab reads **5.76 million rows a day**, enough to exhaust the free D1 read allowance. I'd check the query plan and index the payment reference before worrying about hosting costs.

On Amplify, the [backend goes to sleep after five idle minutes](https://aws.amazon.com/amplify/pricing/). While awake it uses at least half a backend capacity unit (BCU). The Basic allowance of 100 BCU-hours buys **at most 200 awake hours a month**, or about 6 hours and 40 minutes a day over 30 days. A check every 30 seconds keeps the backend awake. At minimum capacity, that one always-open tab could exhaust the month's allowance in just over eight days.

Now take the same app and open it for only two hours each evening. At minimum capacity, with one five-minute idle period each day and no other traffic, that's about **31 BCU-hours a month**. Amplify looks much more attractive.

These are worked examples. I haven't benchmarked the portal on AWS. In our portal, low-data mode already lets the treasurer refresh payment status manually. I'd also pause polling when the tab is hidden.

## Where Cloudflare wins for this portal

Our frontend is a static build. The Worker handles API calls, D1 stores ledger entries, and R2 holds scanned bills. That separation lets us serve the interface without spending a Worker invocation on every JavaScript file or image.

The biggest trade-off is the **500 MB limit on a single free D1 database**. The 5 GB account allowance doesn't give one ledger 5 GB of room. I'd keep PDFs and images out of the database and track their storage separately. The 10 ms CPU budget also makes heavy processing a poor fit for a free Worker. We compress images and run optical character recognition in the browser instead.

For attachments, [R2 Standard](https://developers.cloudflare.com/r2/pricing/) includes 1 million Class A operations, such as writes, and 10 million Class B operations, such as reads, each month. **R2 can bill for overages.** A file-size limit helps, but it won't stop a large number of downloads. If zero spend is mandatory, put limits on both uploads and access to files.

## Where Amplify Basic wins

For a new membership app, I'd rather spend the first weekend building the membership workflow than wiring up sign-in and a database API. Amplify includes both, along with PostgreSQL. It supports up to 25 apps with two environments each, though the account gets only two backends. That distinction matters if you want isolated review and production data for several projects.

The clearest advantage for a strict budget is [what happens at the limit](https://aws.amazon.com/amplify/pricing/). Basic pauses the affected resource until the next billing cycle. AWS doesn't bill for Amplify Basic usage. That protects the budget, but a paused backend on donation day would still be a serious problem. Separately provisioned services such as S3 and Bedrock have their own charges.

I'd also plan backups before storing real transactions. Basic doesn't include PostgreSQL point-in-time recovery. For a financial ledger, I'd want a tested restore procedure before launch.

## What I'd deploy where

- **A portfolio or documentation site** — Cloudflare. A static build can serve a traffic spike without using the daily Worker request allowance.
- **A small internal tool used a few times a day** — Amplify Basic. The integrated PostgreSQL database and authentication save setup work, and long idle periods keep compute usage low.
- **A donation portal with receipts and frequent payment checks** — Cloudflare. I'd keep the existing Worker, watch D1 rows read and cap attachment usage.

For our deployment delay, the smallest fix is to [connect the review Worker to GitHub](https://developers.cloudflare.com/workers/ci-cd/builds/), run tests before deployment and promote the tested commit to production after review. I'd verify the commit on the live site as the final step.

Before choosing a free service, leave your app open in a browser tab for an hour and look at the network panel. Count the requests it makes while nobody touches it. For this portal, that tells me more about the likely monthly cost than the number of registered members.
