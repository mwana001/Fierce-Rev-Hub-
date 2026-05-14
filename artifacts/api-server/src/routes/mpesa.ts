import { Router, type IRouter } from "express";
import { z } from "zod";
import { db, ordersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

const MPESA_BASE_URL = "https://sandbox.safaricom.co.ke";
const SHORT_CODE = "174379";
const PASSKEY = process.env["MPESA_PASSKEY"] ?? "";
const CONSUMER_KEY = process.env["MPESA_CONSUMER_KEY"] ?? "";
const CONSUMER_SECRET = process.env["MPESA_CONSUMER_SECRET"] ?? "";

async function getAccessToken(): Promise<string> {
  const credentials = Buffer.from(`${CONSUMER_KEY}:${CONSUMER_SECRET}`).toString("base64");
  const resp = await fetch(
    `${MPESA_BASE_URL}/oauth/v1/generate?grant_type=client_credentials`,
    { headers: { Authorization: `Basic ${credentials}` } }
  );
  if (!resp.ok) throw new Error(`M-Pesa auth failed: ${resp.status}`);
  const data = await resp.json() as { access_token: string };
  return data.access_token;
}

function getTimestamp(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    now.getFullYear().toString() +
    pad(now.getMonth() + 1) +
    pad(now.getDate()) +
    pad(now.getHours()) +
    pad(now.getMinutes()) +
    pad(now.getSeconds())
  );
}

function getPassword(timestamp: string): string {
  return Buffer.from(`${SHORT_CODE}${PASSKEY}${timestamp}`).toString("base64");
}

const stkPushSchema = z.object({
  phone: z.string().min(9).max(15),
  amount: z.number().int().positive(),
  orderNumber: z.string().min(1),
  orderId: z.number().int().positive(),
});

router.post("/mpesa/stk-push", async (req, res): Promise<void> => {
  const parsed = stkPushSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten().fieldErrors });
    return;
  }

  const { phone, amount, orderNumber, orderId } = parsed.data;

  // Normalize phone number to 254XXXXXXXXX format
  let normalized = phone.replace(/\D/g, "");
  if (normalized.startsWith("0")) normalized = "254" + normalized.slice(1);
  if (normalized.startsWith("+")) normalized = normalized.slice(1);
  if (!normalized.startsWith("254")) normalized = "254" + normalized;

  const domains = process.env["REPLIT_DOMAINS"]?.split(",")[0] ?? "";
  const callbackUrl = domains
    ? `https://${domains}/api/mpesa/callback`
    : "https://example.com/api/mpesa/callback";

  try {
    const token = await getAccessToken();
    const timestamp = getTimestamp();
    const password = getPassword(timestamp);

    const body = {
      BusinessShortCode: SHORT_CODE,
      Password: password,
      Timestamp: timestamp,
      TransactionType: "CustomerPayBillOnline",
      Amount: amount,
      PartyA: normalized,
      PartyB: SHORT_CODE,
      PhoneNumber: normalized,
      CallBackURL: callbackUrl,
      AccountReference: orderNumber,
      TransactionDesc: `Fierce Rev Order ${orderNumber}`,
    };

    const stkResp = await fetch(
      `${MPESA_BASE_URL}/mpesa/stkpush/v1/processrequest`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      }
    );

    const stkData = await stkResp.json() as {
      ResponseCode?: string;
      ResponseDescription?: string;
      MerchantRequestID?: string;
      CheckoutRequestID?: string;
      CustomerMessage?: string;
      errorCode?: string;
      errorMessage?: string;
    };

    if (!stkResp.ok || stkData.ResponseCode !== "0") {
      req.log.error({ stkData }, "M-Pesa STK push failed");
      res.status(502).json({
        error: stkData.errorMessage ?? stkData.ResponseDescription ?? "M-Pesa request failed"
      });
      return;
    }

    // Store CheckoutRequestID on the order for callback matching
    await db
      .update(ordersTable)
      .set({ mpesaCheckoutRequestId: stkData.CheckoutRequestID ?? null })
      .where(eq(ordersTable.id, orderId));

    res.json({
      success: true,
      checkoutRequestId: stkData.CheckoutRequestID,
      customerMessage: stkData.CustomerMessage,
    });
  } catch (err) {
    req.log.error({ err }, "M-Pesa STK push error");
    res.status(500).json({ error: "Payment initiation failed. Please try again." });
  }
});

router.post("/mpesa/callback", async (req, res): Promise<void> => {
  res.json({ ResultCode: 0, ResultDesc: "Accepted" });

  const body = req.body as {
    Body?: {
      stkCallback?: {
        ResultCode?: number;
        CheckoutRequestID?: string;
        CallbackMetadata?: {
          Item?: Array<{ Name: string; Value?: string | number }>;
        };
      };
    };
  };

  const callback = body?.Body?.stkCallback;
  if (!callback) return;

  const { ResultCode, CheckoutRequestID, CallbackMetadata } = callback;

  if (!CheckoutRequestID) return;

  const [order] = await db
    .select()
    .from(ordersTable)
    .where(eq(ordersTable.mpesaCheckoutRequestId, CheckoutRequestID));

  if (!order) {
    req.log.warn({ CheckoutRequestID }, "M-Pesa callback: order not found");
    return;
  }

  if (ResultCode === 0) {
    const items = CallbackMetadata?.Item ?? [];
    const mpesaRef = items.find((i) => i.Name === "MpesaReceiptNumber")?.Value as string | undefined;
    await db
      .update(ordersTable)
      .set({
        status: "paid",
        mpesaReceiptNumber: mpesaRef ?? null,
        paidAt: new Date(),
      })
      .where(eq(ordersTable.id, order.id));
    req.log.info({ orderId: order.id, mpesaRef }, "M-Pesa payment confirmed");
  } else {
    await db
      .update(ordersTable)
      .set({ status: "payment_failed" })
      .where(eq(ordersTable.id, order.id));
    req.log.warn({ orderId: order.id, ResultCode }, "M-Pesa payment failed");
  }
});

router.get("/mpesa/status/:checkoutRequestId", async (req, res): Promise<void> => {
  const { checkoutRequestId } = req.params;

  const [order] = await db
    .select({
      id: ordersTable.id,
      status: ordersTable.status,
      mpesaReceiptNumber: ordersTable.mpesaReceiptNumber,
      orderNumber: ordersTable.orderNumber,
    })
    .from(ordersTable)
    .where(eq(ordersTable.mpesaCheckoutRequestId, checkoutRequestId));

  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  res.json({
    status: order.status,
    mpesaReceiptNumber: order.mpesaReceiptNumber,
    orderNumber: order.orderNumber,
  });
});

export default router;
