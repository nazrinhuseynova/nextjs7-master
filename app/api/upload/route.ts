import { ApiError, handle } from "@/lib/http";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

// export const runtime = "nodejs";

export async function POST(request: Request) {
  return handle(async () => {
    let formData: FormData;

    try {
      formData = await request.formData();
    } catch {
      throw new ApiError(400, "Invalid Form Data");
    }

    const file = formData.get("file");

    if (!(file instanceof File)) {
      throw new ApiError(400, "File is Required");
    }

    if (file.size > 5 * 1024 * 1024) {
      throw new ApiError(413, "Maximum file size is 5MB");
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    const isPng =
      file.type === "image/png" &&
      buffer
        .subarray(0, 8)
        .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));

    const isJpeg =
      file.type === "image/jpeg" &&
      buffer[0] === 255 &&
      buffer[1] === 216 &&
      buffer[2] === 255;

    if (!isPng && !isJpeg) {
      throw new ApiError(415, "Only PNG and JPEG are allowed");
    }

    const extention = isPng ? "png" : "jpg";

    const fileName = `${randomUUID()}.${extention}`;

    const directory = path.join(process.cwd(), "data", "uploads");

    await mkdir(directory, {
      recursive: true,
    });

    await writeFile(path.join(directory, fileName), buffer);

    return Response.json(
      {
        message: "File uploaded",
        fileName,
        size: file.size,
      },
      { status: 201 },
    );
  });
}
