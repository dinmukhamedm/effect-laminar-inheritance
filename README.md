# Effect Package Template with Laminar span inheritance reproduction

This is a package created with `pnpm create effect-app@latest`.

## Usage

1. Copy and fill in the environment

```bash
cp .env.example .env
```

And then edit the `.env` file to fill in the required environment variables.

2. Install dependencies

```bash
pnpm i
```

3. Run the main program

```
pnpm tsx src/Program.ts
# or npx tsx src/Program.ts
```

4. Look at the resulting trace in the Laminar UI, and check that AI SDK spans are nested in effect spans, something like

```
testStreamText
 - streamText
   - ai.streamText
     - actual LLM span
```