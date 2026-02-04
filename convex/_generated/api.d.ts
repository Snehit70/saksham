/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as actions_fetchGitHub from "../actions/fetchGitHub.js";
import type * as actions_generateFeedback from "../actions/generateFeedback.js";
import type * as actions_parseResume from "../actions/parseResume.js";
import type * as admin from "../admin.js";
import type * as auditLog from "../auditLog.js";
import type * as auth from "../auth.js";
import type * as feedback from "../feedback.js";
import type * as history from "../history.js";
import type * as interviewSettings from "../interviewSettings.js";
import type * as interviews from "../interviews.js";
import type * as lib_stateMachine from "../lib/stateMachine.js";
import type * as messages from "../messages.js";
import type * as resumes from "../resumes.js";
import type * as users from "../users.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  "actions/fetchGitHub": typeof actions_fetchGitHub;
  "actions/generateFeedback": typeof actions_generateFeedback;
  "actions/parseResume": typeof actions_parseResume;
  admin: typeof admin;
  auditLog: typeof auditLog;
  auth: typeof auth;
  feedback: typeof feedback;
  history: typeof history;
  interviewSettings: typeof interviewSettings;
  interviews: typeof interviews;
  "lib/stateMachine": typeof lib_stateMachine;
  messages: typeof messages;
  resumes: typeof resumes;
  users: typeof users;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
