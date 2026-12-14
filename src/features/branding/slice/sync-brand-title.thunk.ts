import { createAsyncThunk } from "@reduxjs/toolkit"
import { updateLeadAssistantSettings } from "../../lead-assistant/services/lead-assistant.http"

/**
 * Stores the brand title on customers-ms (assistant `businessName`) so the WhatsApp and voice
 * agents introduce themselves with the same name shown in the branding page. Empty titles are skipped.
 */
export const syncBrandTitleThunk = createAsyncThunk(
  "Branding/syncBrandTitleThunk",
  async (title: string): Promise<void> => {
    const businessName = title.trim()
    if (businessName.length === 0) return
    await updateLeadAssistantSettings({ businessName })
  },
)
