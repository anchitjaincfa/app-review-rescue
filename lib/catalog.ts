export type Surface = "whatsapp" | "messenger" | "ads" | "unknown";

export type PermissionEntry = {
  surface: Exclude<Surface, "unknown">;
  purpose: string;
  commonFailure: string;
  screencastExpectation: string;
  officialUrl: string;
  lastVerified: string;
};

export const PERMISSIONS: Record<string, PermissionEntry> = {
  whatsapp_business_messaging: {
    surface: "whatsapp",
    purpose: "Send and receive messages for a WhatsApp Business Account.",
    commonFailure: "The demo does not visibly show the requested messaging flow.",
    screencastExpectation: "Show the user action, message send, delivery, and the app UI that initiated it.",
    officialUrl: "https://developers.facebook.com/docs/permissions",
    lastVerified: "2026-12-04"
  },
  whatsapp_business_management: {
    surface: "whatsapp",
    purpose: "Manage WhatsApp Business assets used by the app.",
    commonFailure: "The reviewer cannot connect the permission to a visible product workflow.",
    screencastExpectation: "Show asset selection and the exact management action the permission enables.",
    officialUrl: "https://developers.facebook.com/docs/permissions",
    lastVerified: "2026-12-04"
  },
  pages_messaging: {
    surface: "messenger",
    purpose: "Send and receive Page messages through Messenger.",
    commonFailure: "The reviewer cannot reproduce the end-to-end messaging flow.",
    screencastExpectation: "Show the Page, user message, app response, and reviewer-visible result.",
    officialUrl: "https://developers.facebook.com/docs/permissions",
    lastVerified: "2026-12-04"
  },
  pages_manage_metadata: {
    surface: "messenger",
    purpose: "Manage Page metadata needed for Messenger integrations.",
    commonFailure: "The submission does not explain why metadata access is necessary.",
    screencastExpectation: "Show the metadata-dependent setup and resulting Messenger behavior.",
    officialUrl: "https://developers.facebook.com/docs/permissions",
    lastVerified: "2026-12-04"
  },
  ads_management: {
    surface: "ads",
    purpose: "Create and manage ads for authorized ad accounts.",
    commonFailure: "The demo omits the create or edit action that needs the permission.",
    screencastExpectation: "Show ad-account selection, the requested management action, and saved result.",
    officialUrl: "https://developers.facebook.com/docs/permissions",
    lastVerified: "2026-12-04"
  },
  ads_read: {
    surface: "ads",
    purpose: "Read ads and insights for authorized accounts.",
    commonFailure: "The submission does not show where read data appears for the user.",
    screencastExpectation: "Show authorization, data retrieval, and the in-product presentation.",
    officialUrl: "https://developers.facebook.com/docs/permissions",
    lastVerified: "2026-12-04"
  },
  business_management: {
    surface: "ads",
    purpose: "Manage authorized business assets.",
    commonFailure: "The requested access looks broader than the demonstrated use.",
    screencastExpectation: "Show the minimum business asset access and the exact user-facing feature.",
    officialUrl: "https://developers.facebook.com/docs/permissions",
    lastVerified: "2026-12-04"
  }
};
