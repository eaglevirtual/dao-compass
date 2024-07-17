import { Client } from "@upstash/qstash";

const QSTASH_TOKEN = process.env.QSTASH_TOKEN as string;
if (!QSTASH_TOKEN) {
  throw new Error("QSTASH_TOKEN is required.");
}

const qstash = new Client({ token: QSTASH_TOKEN });

export default qstash;
