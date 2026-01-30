import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { extractText } from "unpdf";

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { fileUrl } = await req.json();

    const response = await fetch(fileUrl);
    if (!response.ok) {
      throw new Error(`Failed to fetch PDF: ${response.status}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    if (arrayBuffer.byteLength === 0) {
      throw new Error("Empty PDF file");
    }

    const uint8Array = new Uint8Array(arrayBuffer);
    const result = await extractText(uint8Array, { mergePages: true });
    
    const text = Array.isArray(result.text) ? result.text.join('\n') : result.text;

    return NextResponse.json({
      text: text || "",
      info: { pages: result.totalPages },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("PDF parse error:", message);
    return NextResponse.json(
      { error: `Failed to parse PDF: ${message}` },
      { status: 500 }
    );
  }
}
