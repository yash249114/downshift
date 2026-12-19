# Unit economics

> Draft written by Claude. Every input below is an ASSUMPTION I chose to make the math checkable, not data from Meterline or from customers. Replace them with real numbers from your calls and from Meterline, then rerun the math.

## What a converted customer is worth
Assumptions:
- Average customer routes $5,000 a month of LLM spend through Meterline's committed capacity (the middle of the $1,000 to $20,000 target band).
- Meterline's gross margin on resold capacity is 8% of that spend. This is the least certain number. Providers give volume discounts and Meterline keeps the spread after the 20% commit discount it passes on.
- The average customer stays 24 months.

Revenue per customer is $5,000 × 12 = $60,000 a year. Gross profit is $5,000 × 8% = $400 a month, so LTV = $400 × 24 = $9,600.

## CAC per GTM channel
Cash cost is $0 for all of these, so I price time at $40 an hour. Customers = reports × 0.9% (the conversion below).

| Channel | Cost (time) | Expected reports | Expected customers | CAC per paying customer |
|---|---|---|---|---|
| Replying to public bill posts with a report | 10 hours | 50 | 0.45 | about $890 (22 hours) |
| Show HN launch | 6 hours | 40 | 0.36 | about $670 (17 hours) |
| Worked-example posts, 4 | 12 hours | 60 | 0.54 | about $890 (22 hours) |
| Meterline's own customers | not estimated | not estimated | not estimated | TODO: needs Meterline's customer count and response rate |

Across the three outside channels that is 28 hours for 150 reports and 1.35 customers: about $830 per customer against $9,600 LTV, roughly 12 to 1.

## Conversion rates needed
Funnel: report completed → email left → call booked → paying customer.
- Assumed: 15% leave an email, 30% of those book a call, 20% of calls pay. That is 0.9% from report to customer.
- At 0.9%, one customer needs about 111 reports. At 100 reports a month, expect 0.9 customers a month.
- Break-even: effort per report is about 28 hours × $40 ÷ 150 = $7.50. Each report earns r × $9,600 of lifetime profit, so break-even is r = 0.08%. The assumed 0.9% is about 11 times above that, so the funnel could be 11 times worse before the free tool stops paying for itself. Hosting is $0 to a few dollars a month.

## What must be true for $1M ARR in 18 months
$1M of recurring revenue at $60,000 a year each is 17 customers.
- 17 customers ÷ 0.9% = about 1,900 completed reports over 18 months, or roughly 105 a month on average. Reports must grow past that to cover churn and slow starts, so plan for about 300 a month by month 12.
- The assumption most likely to fail is the 20% call-to-customer rate, and then the $5,000 average spend. If real spend is $2,000, ARR per customer falls to $24,000 and 42 customers are needed.
- At 8% margin, $1M ARR is $80,000 of gross profit a year. Whether that justifies the sales effort is the real question for Meterline, and I cannot answer it without their cost data.
