"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

const RETRY_DELAY_MS = 8_000;
const MAX_ATTEMPTS = 5;

/**
 * Reverifica a conexão com a Kommo sozinho (sem precisar a pessoa dar F5) —
 * usado só no caso "configurado mas a chamada falhou" (EmptyState variant
 * "error"), nunca no caso "não configurado" (que não muda sozinho). Para
 * depois de MAX_ATTEMPTS pra não martelar a API numa falha real e
 * sustentada. Se a tentativa der certo, a página deixa de mostrar o erro e
 * este componente desmonta — os retries param sozinhos.
 */
export function AutoRetry() {
  const router = useRouter();
  const [attempt, setAttempt] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (attempt >= MAX_ATTEMPTS) return;
    timerRef.current = setTimeout(() => {
      setAttempt((a) => a + 1);
      router.refresh();
    }, RETRY_DELAY_MS);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [attempt, router]);

  if (attempt >= MAX_ATTEMPTS) {
    return (
      <p className="mt-2 text-xs text-[var(--muted)]">
        Ainda sem conexão depois de algumas tentativas — atualize a página manualmente quando quiser tentar de novo.
      </p>
    );
  }

  return (
    <p className="mt-2 text-xs text-[var(--muted)]">
      Tentando reconectar automaticamente… (tentativa {attempt + 1} de {MAX_ATTEMPTS})
    </p>
  );
}
