"use node";

if (typeof global.DOMMatrix === 'undefined') {
  (global as any).DOMMatrix = class DOMMatrix {};
}
if (typeof global.ImageData === 'undefined') {
  (global as any).ImageData = class ImageData {};
}
if (typeof global.Path2D === 'undefined') {
  (global as any).Path2D = class Path2D {};
}

import { action } from "../_generated/server";
import { v } from "convex/values";
// @ts-ignore
const pdf = require("pdf-parse");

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
    
    const buffer = Buffer.from(arrayBuffer);
    
    try {
      const data = await pdf(buffer);
      return {
        text: data.text || "",
        info: data.info || {},
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      console.error("PDF parse error:", message);
      throw new Error(`Failed to parse PDF: ${message}`);
    }
  },
});
