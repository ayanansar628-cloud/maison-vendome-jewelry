import crypto from "crypto";

function getS3Config() {
  const bucket = (process.env.BRUIN_S3_BUCKET || "").trim();
  const region = (process.env.BRUIN_S3_REGION || "eu-north-1").trim();
  const accessKeyId = (process.env.BRUIN_S3_ACCESS_KEY_ID || "").trim();
  const secretAccessKey = (process.env.BRUIN_S3_SECRET_ACCESS_KEY || "").trim();
  const objectKey = (process.env.BRUIN_S3_DB_KEY || "db/bruin-db.json").trim();

  if (!bucket || !accessKeyId || !secretAccessKey) return null;
  return { bucket, region, accessKeyId, secretAccessKey, objectKey };
}

export function isS3DbConfigured(): boolean {
  return Boolean(getS3Config());
}

function sha256Hex(data: string | Buffer): string {
  return crypto.createHash("sha256").update(data).digest("hex");
}

function hmac(key: string | Buffer, data: string): Buffer {
  return crypto.createHmac("sha256", key).update(data, "utf8").digest();
}

function signS3Request(params: {
  method: "GET" | "PUT" | "HEAD";
  host: string;
  canonicalUri: string;
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
  body?: string;
  contentType?: string;
}): Record<string, string> {
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, ""); // YYYYMMDDTHHMMSSZ
  const dateStamp = amzDate.slice(0, 8);
  const payloadHash = sha256Hex(params.body ?? "");

  const headersToSign: Record<string, string> = {
    host: params.host,
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": amzDate,
  };
  if (params.contentType) {
    headersToSign["content-type"] = params.contentType;
  }

  const sortedKeys = Object.keys(headersToSign).sort();
  const canonicalHeaders = sortedKeys.map((k) => `${k}:${headersToSign[k]}\n`).join("");
  const signedHeaders = sortedKeys.join(";");

  const canonicalRequest = [
    params.method,
    params.canonicalUri,
    "",
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join("\n");

  const scope = `${dateStamp}/${params.region}/s3/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    scope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const kDate = hmac(`AWS4${params.secretAccessKey}`, dateStamp);
  const kRegion = hmac(kDate, params.region);
  const kService = hmac(kRegion, "s3");
  const kSigning = hmac(kService, "aws4_request");
  const signature = crypto
    .createHmac("sha256", kSigning)
    .update(stringToSign, "utf8")
    .digest("hex");

  const authorization = `AWS4-HMAC-SHA256 Credential=${params.accessKeyId}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const out: Record<string, string> = {
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": amzDate,
    Authorization: authorization,
  };
  if (params.contentType) {
    out["Content-Type"] = params.contentType;
  }
  return out;
}

export async function readDbFromS3(): Promise<{ data: any; etag: string } | null> {
  const cfg = getS3Config();
  if (!cfg) return null;

  const host = `${cfg.bucket}.s3.${cfg.region}.amazonaws.com`;
  const canonicalUri = `/${cfg.objectKey.replace(/^\/+/, "").split("/").map(encodeURIComponent).join("/")}`;
  const headers = signS3Request({
    method: "GET",
    host,
    canonicalUri,
    region: cfg.region,
    accessKeyId: cfg.accessKeyId,
    secretAccessKey: cfg.secretAccessKey,
  });

  const res = await fetch(`https://${host}${canonicalUri}`, {
    method: "GET",
    headers,
    cache: "no-store",
    signal: AbortSignal.timeout(4000),
  });

  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(`S3 DB GET failed: ${res.status}`);
  }

  const etag = res.headers.get("etag") || "";
  const data = await res.json();
  return { data, etag };
}

export async function writeDbToS3(payload: any): Promise<string | null> {
  const cfg = getS3Config();
  if (!cfg) return null;

  const body = JSON.stringify(payload);
  const host = `${cfg.bucket}.s3.${cfg.region}.amazonaws.com`;
  const canonicalUri = `/${cfg.objectKey.replace(/^\/+/, "").split("/").map(encodeURIComponent).join("/")}`;
  const headers = signS3Request({
    method: "PUT",
    host,
    canonicalUri,
    region: cfg.region,
    accessKeyId: cfg.accessKeyId,
    secretAccessKey: cfg.secretAccessKey,
    body,
    contentType: "application/json",
  });

  const res = await fetch(`https://${host}${canonicalUri}`, {
    method: "PUT",
    headers,
    body,
    signal: AbortSignal.timeout(5000),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`S3 DB PUT failed: ${res.status} ${errText.slice(0, 120)}`);
  }

  return res.headers.get("etag") || null;
}

export async function headDbInS3(): Promise<string | null> {
  const cfg = getS3Config();
  if (!cfg) return null;

  const host = `${cfg.bucket}.s3.${cfg.region}.amazonaws.com`;
  const canonicalUri = `/${cfg.objectKey.replace(/^\/+/, "").split("/").map(encodeURIComponent).join("/")}`;
  const headers = signS3Request({
    method: "HEAD",
    host,
    canonicalUri,
    region: cfg.region,
    accessKeyId: cfg.accessKeyId,
    secretAccessKey: cfg.secretAccessKey,
  });

  const res = await fetch(`https://${host}${canonicalUri}`, {
    method: "HEAD",
    headers,
    cache: "no-store",
    signal: AbortSignal.timeout(2500),
  });

  if (!res.ok) return null;
  return res.headers.get("etag") || null;
}
