import { ScreenDocument, type ScreenKey } from "../models/ScreenDocument.js";
import { defaultPayloads } from "./defaultPayloads.js";

const keys: ScreenKey[] = ["home", "nutrition", "workouts", "onboarding"];

export async function ensureSeeded(): Promise<void> {
  for (const key of keys) {
    const exists = await ScreenDocument.exists({ key });
    if (!exists) {
      await ScreenDocument.create({ key, payload: defaultPayloads[key] });
    }
  }
}
