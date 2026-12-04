"use client";

import dynamic from "next/dynamic";

const ClayScene = dynamic(() => import("./ClayScene"), { ssr: false, loading: () => <div className="clay-fallback" /> });

export default function Clay() {
  return <ClayScene />;
}
