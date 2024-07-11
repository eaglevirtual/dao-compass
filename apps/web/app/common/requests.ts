import { ZodSchema, z } from "zod";

export async function parseRequestBody<T>(
  req: Request,
  schema: ZodSchema<T>
): Promise<{ data?: T; error?: string; status?: number }> {
  const reqBody = await req.json();
  try {
    const parsedBody = schema.parse(reqBody);
    return { data: parsedBody };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { error: error.errors[0].message, status: 400 };
    } else {
      throw error;
    }
  }
}
