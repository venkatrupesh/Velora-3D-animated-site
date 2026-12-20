import { receipt } from "./orders.js";
import React, { useEffect, useRef, useState } from "react";

export function useReturn(open, setCart, record) {
  const [notice, setNotice] = useState("");
  useEffect(() => {
    const state = new URLSearchParams(location.search).get("checkout");
    if (!["success", "cancel"].includes(state)) return;
    open("Cart");
    if (state === "cancel") {
      history.replaceState(null, "", location.pathname);
      setNotice("Checkout cancelled. Your cart has been saved.");
      return;
    }
    setNotice("Checking your payment…");
    fetch("/api/checkout?status=1")
      .then((r) => r.json())
      .then((data) => {
        if (data.paid !== true) throw Error();
        history.replaceState(null, "", location.pathname);
        if (data.orderId)
          record(
            receipt(data.cart.split(",").map(Number), data.mode, data.orderId),
          );
        setCart((old) =>
          old.join(",") === data.cart ? old.map(() => 0) : old,
        );
        setNotice(
          data.mode === "test"
            ? "Test payment confirmed. No money was collected."
            : "Payment confirmed. Thank you for your order.",
        );
      })
      .catch(() =>
        setNotice(
          "Payment could not be verified. Check with the merchant before paying again.",
        ),
      );
  }, []);
  return notice;
}

export default function Checkout({ cart }) {
  const [mode, setMode] = useState("loading"),
    [error, setError] = useState(false),
    [busy, setBusy] = useState(false);
  const attempt = useRef();
  useEffect(() => {
    fetch("/api/checkout")
      .then((r) => r.json())
      .then((data) => setMode(data.mode))
      .catch(() => setMode("off"));
  }, []);
  async function pay() {
    if (busy) return;
    setBusy(true);
    setError(false);
    try {
      if (attempt.current?.cart !== cart)
        attempt.current = { cart, attempt: crypto.randomUUID() };
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(attempt.current),
      });
      const data = await res.json();
      if (!res.ok || !data.url?.startsWith("https://checkout.stripe.com/"))
        throw Error();
      location.assign(data.url);
    } catch {
      setBusy(false);
      setError(true);
    }
  }
  if (!["test", "live"].includes(mode))
    return (
      <p className="availability">
        {mode === "loading"
          ? "Checking availability…"
          : "Online ordering is currently unavailable."}
      </p>
    );
  return (
    <>
      <p className="availability">
        US delivery only ·{" "}
        {mode === "test"
          ? "Test mode. No real charges."
          : "Secure payment with Stripe."}
      </p>
      <button className="cta" disabled={busy} onClick={pay}>
        {busy
          ? "Opening Stripe…"
          : mode === "test"
            ? "Test checkout"
            : "Checkout"}
      </button>
      {error && <p role="alert">Checkout could not open. Please try again.</p>}
    </>
  );
}
