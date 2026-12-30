import type { TipId } from "../../../tasarim-ayarlari.ts";
import type { TipTanimi } from "../turler.ts";
import { gardirop } from "./gardirop.ts";
import { mutfak } from "./mutfak.ts";
import { tv } from "./tv.ts";
import { vestiyer } from "./vestiyer.ts";

/** Sayfadaki sıra budur. Yeni tip: dosyasını yazın, buraya bir satır ekleyin. */
export const TIPLER: Record<TipId, TipTanimi> = {
  gardirop,
  mutfak,
  tv,
  vestiyer,
};
