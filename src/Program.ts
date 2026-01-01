import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-proto"
import { SimpleSpanProcessor } from "@opentelemetry/sdk-trace-base"
import { streamText } from "ai"
import { openai } from "@ai-sdk/openai"


import * as Effect from "effect/Effect"
import { NodeSdk } from "@effect/opentelemetry"
import { getTracer, Laminar, LaminarSpanProcessor } from "@lmnr-ai/lmnr"


const spanProcessor = new LaminarSpanProcessor();

// Set up Effect's OpenTelemetry layer
const TracingLive = NodeSdk.layer(() => ({
  resource: { serviceName: "effect-lmnr-test" },
  spanProcessor,
}));

Laminar.initialize({
  inheritGlobalContext: true,
  spanProcessor,
});


const testStreamText = Effect.gen(function* () {
  const result = yield* Effect.promise(async () => {
    const streamResult = streamText({
      model: openai(process.env.OPENAI_MODEL ?? 'gpt-5-nano'),
      messages: [
        { role: "user", content: "What's the capital of France?" }
      ],
      experimental_telemetry: {
        isEnabled: true,
        tracer: getTracer(),
      }
    })

    // Consume the stream
    for await (const chunk of streamResult.textStream) {
      process.stdout.write(chunk)
    }

    return streamResult
  }).pipe(Effect.withSpan("streamText"))

  return result
}).pipe(Effect.withSpan("testStreamText"));


// Run the program with Effect's tracing layer
const program = testStreamText.pipe(Effect.provide(TracingLive))

Effect.runPromise(program).catch((e) => {
  console.error(e)
}).finally(() => {
  Laminar.shutdown().catch((e) => {
    console.error(e)
  }).finally(() => {
    console.log("shutdown complete")
  })
});
