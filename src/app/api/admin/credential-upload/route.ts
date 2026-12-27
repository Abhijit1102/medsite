import { isAdmin } from "@/lib/auth";
import { clientIp, fail } from "@/lib/utils/http";
import { rateLimit } from "@/lib/utils/rate-limit";

export const runtime = "nodejs";

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const FILE_TYPES: Record<string, { extension: string; matches: (bytes: Uint8Array) => boolean }> = {
  "application/pdf": {
    extension: "pdf",
    matches: (bytes) => bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46 && bytes[4] === 0x2d,
  },
  "image/jpeg": {
    extension: "jpg",
    matches: (bytes) => bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff,
  },
  "image/png": {
    extension: "png",
    matches: (bytes) => bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 && bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a,
  },
  "image/webp": {
    extension: "webp",
    matches: (bytes) => bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50,
  },
};

export async function POST(request: Request) {
  if (!(await isAdmin())) return fail("Please sign in.", 401);
  if (!rateLimit(`credential-upload:${clientIp(request)}`, 12, 60_000))
    return fail("Too many uploads. Please wait a minute and try again.", 429);

  const contentLength = Number(request.headers.get("content-length"));
  if (!Number.isFinite(contentLength) || contentLength <= 0 || contentLength > MAX_FILE_BYTES + 64_000)
    return fail("Upload must include a content length and be no larger than 5 MB.", 413);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail("Could not read the upload. Choose a PDF or image and try again.", 400);
  }
  const file = form.get("file");
  if (!(file instanceof File)) return fail("Choose a credential file to upload.", 400);
  if (file.size === 0 || file.size > MAX_FILE_BYTES) return fail("Credential files must be between 1 byte and 5 MB.", 413);

  const fileType = FILE_TYPES[file.type];
  if (!fileType) return fail("Use a PDF, JPEG, PNG, or WebP file.", 415);

  let bytes: ArrayBuffer;
  try {
    bytes = await file.arrayBuffer();
  } catch {
    return fail("Could not read the selected file.", 400);
  }
  if (!fileType.matches(new Uint8Array(bytes))) return fail("The file contents do not match its declared type.", 415);

  const storageUrl = process.env.SUPABASE_URL;
  const storageKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.SUPABASE_CREDENTIALS_BUCKET?.trim();
  if (!storageUrl || !storageKey || !bucket)
    return fail("Credential uploads are not configured. Set up Supabase Storage for public credential files.", 503);

  let origin: URL;
  try {
    origin = new URL(storageUrl);
  } catch {
    return fail("Credential storage is not configured correctly.", 503);
  }
  if (origin.protocol !== "https:" && !(origin.protocol === "http:" && ["localhost", "127.0.0.1"].includes(origin.hostname)))
    return fail("Credential storage must use HTTPS.", 503);

  const objectPath = `credentials/${crypto.randomUUID()}.${fileType.extension}`;
  const encodedPath = objectPath.split("/").map(encodeURIComponent).join("/");
  const baseUrl = storageUrl.replace(/\/+$/, "");
  const uploadUrl = `${baseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${encodedPath}`;
  let response: Response;
  try {
    response = await fetch(uploadUrl, {
      method: "POST",
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
      headers: {
        apikey: storageKey,
        ...(storageKey.startsWith("eyJ") ? { Authorization: `Bearer ${storageKey}` } : {}),
        "Content-Type": file.type,
        "Content-Disposition": "attachment",
        "x-upsert": "false",
      },
      body: bytes,
    });
  } catch {
    console.error("Credential storage upload could not be reached.");
    return fail("Credential storage is temporarily unavailable. Please try again.", 503);
  }
  if (!response.ok) {
    console.error("Credential storage rejected an upload:", response.status);
    return fail("Credential storage rejected the file. Check the bucket configuration and try again.", 502);
  }

  const publicUrl = `${baseUrl}/storage/v1/object/public/${encodeURIComponent(bucket)}/${encodedPath}`;
  return Response.json({ url: publicUrl }, { headers: { "Cache-Control": "no-store" } });
}
