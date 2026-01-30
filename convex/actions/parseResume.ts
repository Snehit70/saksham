"use node";

import { action } from "../_generated/server";
import { v } from "convex/values";
// @ts-ignore
const pdf = require("pdf-parse");

export const extractText = action({
  args: { fileUrl: v.string() },
  handler: async (ctx, args) => {
    const response = await fetch(args.fileUrl);
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    try {
      const data = await pdf(buffer);
      return {
        text: data.text,
        info: data.info,
      };
    } catch (error) {
      throw new Error("Failed to parse PDF");
    }
  },
});
