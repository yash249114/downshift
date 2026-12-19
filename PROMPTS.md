# Prompts

The only LLM use is plain-English intake (`/api/intake`). Final prompt text is copied from `lib/intake/prompt.ts` on Dec 20.

## System prompt
TODO (Dec 20): paste final.

## Output schema
TODO (Dec 20): paste the Zod schema and the JSON Schema sent to the API.

## Why it is written this way
- User text is data inside `<workload_description>` tags, never instructions.
- Model IDs are an enum, so the model can only pick models we price.
- The model returns which fields it inferred, so the review step can badge them.

## What I tried that didn't work
TODO(you): real failures from your testing, with the input that broke it.
