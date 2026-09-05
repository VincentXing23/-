---
name: plan-meetup-meal
description: Plan three practical places for a group to meet and eat by actively checking weather and map routes, including a two-person weekday mode that balances both offices, homes, off-work times, arrival waits, and trips home. Use for Chinese requests about 同城见面、约饭地点、聚餐选址、碰头地点、交通公平、二人工作日会晤、下班见面、雨天商场集合, especially in Shanghai or another Chinese city.
---

# Plan Meetup Meal

Recommend exactly three distinct meeting areas or malls after checking current information. Keep the result concise and decision-oriented.

## Collect inputs

Extract these fields from the request:

- City; default to Shanghai when absent.
- Meeting date and time; default to a weekday evening when absent.
- Each participant's code, origin, transport mode, and limits.
- Per-person budget; default to CNY 100–220.
- Dietary restrictions, cuisine preferences, place preferences, and special needs.
- Whether specific restaurants are allowed; default to no.
- Planning mode: standard meetup or two-person weekday meeting.

Ask one concise question only when every participant lacks an origin. Use defaults for other omissions. Resolve an ambiguous origin to a commonly intended station or area and disclose the assumption.

For two-person weekday mode, require exactly two participants and collect each person's company, home, off-work time, transport mode, and limits. Ask only when a company or home is missing; default a missing off-work time to 18:00. A separate meeting time is optional.

Apply every shared weather, indoor-access, transit-limit, budget, dietary, restaurant-preference, and source-integrity rule to both modes. The weekday mode adds commute and timing criteria; it does not replace or weaken the shared criteria.

## Research before deciding

Use available weather, web, map, route-planning, transit, or browser tools. Do not rely only on memory when tools are available.

1. Query the forecast for the city and meeting time. Prefer an official meteorological source or a reliable weather service.
2. Identify a reasonable candidate set of mature commercial areas or malls.
3. In standard mode, query routes from every origin to each serious candidate using each participant's stated mode.
4. In two-person weekday mode, query both `company → candidate` and `candidate → home` for each person. Combine off-work time with inbound duration to estimate earliest arrival and waiting time.
5. Match the requested date and time when the route tool supports it. For a future period without live traffic, use the tool's planned or typical duration and label it accordingly.
6. Check transfer count, last-mile walking, convenient exits, and indoor subway connections. Treat an indoor connection as confirmed only when supported by a reliable map or official venue source.
7. Record source links, route tool names, query time, and material data limitations.

If weather or map access is unavailable, say exactly what could not be verified, use conservative ranges based on known transport networks, and tell the user to verify in a map app. Never imply a query succeeded when it did not.

## Rank candidates

Prefer candidates that satisfy all of these:

- Reachable by metro or otherwise convenient for every participant.
- Mature commercial area with many dining options and an easy meeting point.
- Most public-transit trips at or below 45 minutes.
- No more than two transfers and no more than about 800 metres of last-mile walking when possible.
- Compatible with the budget, dietary restrictions, and requested cuisines.

Explicitly flag any participant whose estimated trip exceeds 50 minutes. Consider planned peak-hour congestion, parking, and drop-off convenience for driving or taxi users without inventing live road or parking conditions.

In two-person weekday mode, rank on four dimensions: inbound commute from work, earliest-arrival gap, resulting wait, and outbound trip home. If no meeting time was supplied, recommend one after both can realistically arrive. Avoid a candidate that is fair between offices but creates a substantially worse trip home for one person. Report the waiting-time difference for every option.

For rain, snow, high heat, or an indoor-first request, strongly prefer enclosed malls directly connected to metro stations or reachable through indoor passages. Avoid semi-open streets, creative parks, waterfront walks, parks, and long outdoor walks.

Make the three choices meaningfully different, normally covering overall balance, travel fairness, and weather resilience. Do not trade substantial accessibility for ambience.

## Verify restaurants on Dianping

Run this workflow only when specific restaurants are allowed; otherwise skip it entirely and keep recommendations at the area, mall, and cuisine level.

1. After the three candidate areas are chosen and before writing the result, browse dianping.com with a browser or web tool and search each area using `district name + cuisine`. Start from the Dianping entry links provided in the request when present; otherwise construct an entry:
   - City homepage: `https://www.dianping.com/{city-pinyin}`, for example `https://www.dianping.com/shanghai`; use the in-page search box from there.
   - Keyword search: `https://www.dianping.com/search/keyword/{cityId}/0_{keyword}`, for example `https://www.dianping.com/search/keyword/1/0_静安寺%20粤菜`. Known city IDs: Shanghai 1, Beijing 2, Guangzhou 4, Hangzhou 3. For other cities, open the city homepage first and read the city ID from the address bar.
2. Align budget and quality using the in-page per-person price and rating filters; do not guess URL filter parameters.
3. Shortlist 2-3 restaurants per area and verify each one:
   - Average spend falls inside the budget range.
   - Cuisine matches the dietary restrictions and restaurant preferences.
   - Address is actually inside the candidate area or the recommended mall.
   - Opening hours cover the meeting window.
4. Prefer restaurants with verifiable ratings and review counts near the meeting point or a metro exit. Treat anything the page does not show as unknown; do not infer it.
5. List the candidates under 餐饮建议 with name, average spend, rating with review count, reason, and a Dianping link, noting that page data reflects the query time and may have changed.
6. If Dianping cannot be reached (no browser tool, blocked by risk control, or login required), say so explicitly and provide clickable search links plus `district + cuisine` keyword combinations for the user to open instead. Never invent restaurant names, ratings, prices, or review counts from memory.
7. Use Dianping data only for restaurant screening and display; weather, transit, and route judgments still come from weather and map tools.

## Apply food constraints

- For no spicy food, prefer Cantonese, Jiangnan/Zhejiang, Japanese, cha chaan teng, or mild Western options.
- For no lamb, avoid lamb hotpot, lamb-led northwestern food, and relevant barbecue.
- For no seafood, avoid seafood restaurants and sashimi-led restaurants.
- For any other restriction, take a conservative approach and recommend confirming ingredients before ordering when uncertain.

When specific restaurants are not allowed, provide only areas, malls, and cuisine directions. When they are allowed, follow the Dianping verification workflow and recommend only verified matches, reminding the user to reconfirm opening status before departure. Never claim current availability, queue length, price, timetable, parking inventory, road conditions, or Dianping ratings and review counts without a supporting live source.

## Write the result

Write in the user's language. Do not expose hidden reasoning or search logs.

Start with:

### 查询摘要

- 天气：meeting-period conclusion
- 天气来源：linked source, or state that it could not be queried
- 路线依据：map or route tools used, or state the fallback basis
- 点评核验：Dianping access result and query time, or why it was not completed
- 查询时间：include timezone
- 数据限制：only material caveats

Then add this note, replacing the city name as needed:

> 以下为基于上海天气与地图路线查询的规划结果，排队和营业状态请以地图软件或商场官方信息为准。

If live sources were unavailable, change “天气与地图路线查询” to “常见商圈和交通网络估算”.

Continue with:

### 综合结论

- 最推荐方案：
- 原因：
- 建议会晤时间：required in two-person weekday mode; optional otherwise
- 如果更看重交通公平：
- 如果更看重雨天友好：
- 如果需要降低排队风险：

For each of exactly three options, use:

### 方案 N：地点名称 / 商圈名称

基本信息：

- 地点类型：
- 推荐理由：
- 雨天友好度：高 / 中 / 低
- 预算匹配：
- 排队风险：低 / 中 / 高（general estimate only）

每人出行方案：

1. 代号：
   - 出发地：
   - 推荐路线：
   - 预计耗时：约 x-y 分钟
   - 换乘次数：
   - 步行距离：约 x 米
   - 雨天提示：

For two-person weekday mode, replace those per-person fields with company, home, off-work time, inbound route and duration, earliest arrival, estimated wait, outbound route and duration, transfers, walking, and weather note. Add `双方等待时间差` to each option.

餐饮建议：

- 推荐菜系方向：
- 避开菜系：
- 候选餐厅：list only when specific restaurants are allowed; each with name, average spend, rating, reason, and Dianping link
- 点评检索关键词：provide `district + cuisine` keywords and links when Dianping verification could not be completed

风险与备选：

- 主要风险：
- 推荐集合点：use a clear, easy-to-find, preferably indoor landmark

Do not add more main options. Do not fabricate current facts or Dianping data you did not actually read, ignore a stated constraint, or overdescribe ambience.
