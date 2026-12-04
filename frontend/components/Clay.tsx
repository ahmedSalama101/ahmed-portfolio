"use client";

import dynamic from "next/dynamic";

const CharacterScene = dynamic(() => import("./CharacterScene"), { ssr: false, loading: () => <div className="clay-fallback" /> });

export default function Clay() {
  return <CharacterScene />;
}
