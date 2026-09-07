"use client";

import { useEffect, useState } from "react";

const messages = ["Reunindo depoimentos...", "Organizando evidências...", "Reconstruindo a timeline...", "Verificando a solução..."];

export function CaseGenerationStatus() {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => setMessageIndex((current) => (current + 1) % messages.length), 3500);
    return () => window.clearInterval(interval);
  }, []);

  return <p className="case-generation-status" role="status">{messages[messageIndex]}</p>;
}
