import { intakeRequestSchema, validateIntakeOutput } from './intake-schema';
export async function runIntake(input:unknown, dependencies:{reserve:()=>Promise<void>;generate:(description:string)=>Promise<string>}) {
  const {description}=intakeRequestSchema.parse(input);
  // Reserve exactly once, before generation. No automatic retries or releases:
  // a timed-out/invalid response may still have been billed by the provider.
  await dependencies.reserve();
  return validateIntakeOutput(await dependencies.generate(description));
}
