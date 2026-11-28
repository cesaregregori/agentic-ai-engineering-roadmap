# Validated OpenAI gateway increment

Accept unknown input through an async TypeScript entry point and validate it with Zod before dispatch. The public text-only request contains user and assistant history ending in the current user message. Application instructions come from trusted configuration. Return actionable validation issues and preserve the effective context policy metadata.

Use the installed OpenAI SDK and its Responses API. Translate the text context to provider input, cap output, disable SDK retries so the Router owns retries, and return structured outcomes. Count locally using the model's configured estimator. Verify the request and error translation with a simulated HTTP transport, including zero dispatches for invalid input.

Provide a reproducible one-request smoke command using server-side credentials. A live invocation requires separate authorization.
