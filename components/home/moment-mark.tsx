"use client";

import { useEffect } from "react";
import { currentMoment } from "@/lib/moment";

/**
 * Names the moment in Cotonou on `<html data-moment>` when the home page opens from another page,
 * where the inline script of the first load does not run again.
 */
export function MomentMark() {
  useEffect(() => {
    document.documentElement.dataset.moment = currentMoment(new Date());
  }, []);
  return null;
}
