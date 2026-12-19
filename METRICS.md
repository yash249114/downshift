# Metrics

> Draft written by Claude. The thresholds are my guesses; replace them with what the first real traffic shows.

## North Star metric and why
**Qualified reports per week:** completed reports with more than $1,000 a month of savings whose creator left an email with consent. This tool is used a few times a year per person, so daily actives would mislead. It also joins the two things the business needs: people with real savings, and a way to reach them. A report with large savings but no email is a miss, and so is an email on a tiny report.

## Three input metrics
1. **Report completion rate:** reports saved ÷ visitors who start the form. It shows whether the input is too hard. Target above 40%.
2. **High-savings share:** reports with more than $1,000 a month of savings ÷ all reports. It shows whether the right people arrive. Target above 20%.
3. **Lead capture rate on high-savings reports:** emails with consent ÷ high-savings reports. It shows whether the offer and form work. Target above 10%.

A fourth number to watch but not chase: the share of AI intakes that fall back to the parser, because a high rate means the cap or limits are hurting real users.

## What I'd instrument first
The `reports` and `leads` tables already hold what the three input metrics need (savings, a high or low verdict, created date, and consent). I would add one `events` table with three rows per visit and no personal data: `form_started`, `report_saved`, `lead_submitted`, plus a `source` field from the referrer. Page analytics would come second. I would not store the text people type into the helper.

## The number that would make me change direction
If after 500 completed reports fewer than 2% of the high-savings ones leave an email, the problem is the offer or the trust, not traffic, and more traffic won't fix it. I'd stop posting and go back to 10 calls with the people who saw the report and didn't submit. A second signal: if most high-savings reports come from people who cannot actually switch models for compliance or contract reasons, the target user is wrong.
