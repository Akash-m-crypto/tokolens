import { intakeRequestSchema, validateIntakeOutput } from './intake-schema';
import { ZodError } from 'zod';
export class IntakeOutputInvalid extends Error {
  constructor(readonly issues: {field:string;code:string}[]) {
    super('AI extraction returned invalid fields. Please retry or enter details manually.');
  }
}
export async function runIntake(input:unknown, dependencies:{reserve:()=>Promise<void>;generate:(description:string)=>Promise<string>}) {
  const {description}=intakeRequestSchema.parse(input);
  // Reserve exactly once, before generation. No automatic retries or releases:
  // a timed-out/invalid response may still have been billed by the provider.
  await dependencies.reserve();
  const output=await dependencies.generate(description);
  try { return validateIntakeOutput(output); }
  catch(error) {
    // Schema-owned paths/codes only: never log the generated content or issue messages.
    throw new IntakeOutputInvalid(error instanceof ZodError ? error.issues.map(issue=>({field:issue.path.filter(part=>typeof part==='number'||['workloads','modelId','requests','inputTokens','outputTokens','task','quality','repeatedPrefixPercent','delayTolerantPercent','existingDiscountPercent','inferred'].includes(String(part))).join('.'),code:issue.code})) : [{field:'result',code:'invalid_output'}]);
  }
}
