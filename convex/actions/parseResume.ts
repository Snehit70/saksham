"use node";

import { action } from "../_generated/server";
import { v } from "convex/values";
import { extractText as extractPdfText } from "unpdf";

export const extractText = action({
  args: { fileUrl: v.string() },
  handler: async (ctx, args) => {
    const response = await fetch(args.fileUrl);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch PDF: ${response.status}`);
    }
    
    const arrayBuffer = await response.arrayBuffer();
    
    if (arrayBuffer.byteLength === 0) {
      throw new Error("Empty PDF file");
    }
    
    try {
      const uint8Array = new Uint8Array(arrayBuffer);
      const result = await extractPdfText(uint8Array, { mergePages: true });
      
      const text = Array.isArray(result.text) ? result.text.join('\n') : result.text;
      
      return {
        text: text || "",
        info: { pages: result.totalPages },
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      console.error("PDF parse error:", message);
      throw new Error(`Failed to parse PDF: ${message}`);
    }
  },
});
