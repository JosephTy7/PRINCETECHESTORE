import { apiClient } from "./client";

// Payment Request/Response Types
interface PaymentInitiateRequest {
  order_id: number;
  amount: number;
  payment_method: "card" | "bank_transfer" | "upi" | "airtel_money" | string;
  currency?: string;
  from_payer?: string; // Payer identifier (phone number for mobile money)
}

interface AirtelMoneyPaymentRequest {
  order_id: number;
  amount: number;
  phone_number: string; // Customer's Airtel Money registered phone number
  customer_email?: string;
  customer_name?: string;
  transaction_reference?: string; // Unique reference for the transaction
  currency?: string;
}

interface MtnMoneyPaymentRequest {
  order_id: number;
  amount: number;
  phone_number: string; // Customer's MTN Mobile Money registered phone number
  customer_email?: string;
  customer_name?: string;
  transaction_reference?: string; // Unique reference for the transaction
  currency?: string;
}

interface ZamtelMoneyPaymentRequest {
  order_id: number;
  amount: number;
  phone_number: string; // Customer's Zamtel Kwacha registered phone number
  customer_email?: string;
  customer_name?: string;
  transaction_reference?: string; // Unique reference for the transaction
  currency?: string;
}

interface AirtelMoneyPaymentResponse {
  payment_id: number;
  order_id: number;
  amount: number;
  currency: string;
  status: string;
  transaction_ref: string;
  airtel_transaction_id?: string;
  payment_url?: string;
  redirect_url?: string;
  ussd_code?: string;
  created_at: string;
}

interface MtnMoneyPaymentResponse {
  payment_id: number;
  order_id: number;
  amount: number;
  currency: string;
  status: string;
  transaction_ref: string;
  mtn_transaction_id?: string;
  payment_url?: string;
  redirect_url?: string;
  ussd_code?: string;
  created_at: string;
}

interface ZamtelMoneyPaymentResponse {
  payment_id: number;
  order_id: number;
  amount: number;
  currency: string;
  status: string;
  transaction_ref: string;
  zamtel_transaction_id?: string;
  payment_url?: string;
  redirect_url?: string;
  ussd_code?: string;
  created_at: string;
}

interface PaymentInitiateResponse {
  payment_id: number;
  order_id: number;
  amount: number;
  currency: string;
  status: string;
  payment_url?: string;
  transaction_id?: string;
  created_at: string;
}

interface PaymentVerifyRequest {
  payment_id: number;
  transaction_id: string;
  verification_data?: any; // Additional verification data from payment gateway
}

interface PaymentVerifyResponse {
  payment_id: number;
  status: string;
  verified: boolean;
  message: string;
  updated_at: string;
}

interface PaymentStatusResponse {
  payment_id: number;
  order_id: number;
  amount: number;
  status: string; // 'pending', 'initiated', 'verified', 'completed', 'failed', 'cancelled'
  payment_method: string;
  transaction_id?: string;
  created_at: string;
  updated_at: string;
  error_message?: string;
}

interface SwishPaymentRequest {
  order_id: number;
  subscriber_number: string; // Zambian international format, e.g. 260978905095
  flow?: "ussd" | "push";
  mpin?: string;
  remark1?: string;
  // Stable key derived from the order so retries return the existing
  // payment instead of creating duplicates. Sent as the Idempotency-Key header.
  idempotencyKey?: string;
}

interface SwishPaymentResponse {
  id: number;
  order: number;
  amount: string;
  status: string;
  payment_method: string;
  transaction_id?: string;
  next_step?: string;
  error_message?: string;
}

interface WaitForPaymentOptions {
  timeoutMs?: number;
  intervalMs?: number;
  shouldStop?: () => boolean;
}

interface WaitForPaymentResult {
  successful: boolean;
  timedOut?: boolean;
  stopped?: boolean;
  payment?: PaymentStatusResponse;
}

interface OrderPaymentResponse {
  order_id: number;
  payment_status: string;
  payment_id?: number;
  total_amount: number;
  paid_amount: number;
  pending_amount: number;
  payment_methods: string[];
}

class PaymentService {
  /**
   * Initiate a new payment for an order
   * POST /payments/initiate/
   */
  async initiatePayment(
    data: PaymentInitiateRequest,
  ): Promise<PaymentInitiateResponse> {
    return apiClient.post("/payments/initiate/", data);
  }

  /**
   * Verify a payment after transaction at gateway
   * POST /payments/verify/
   */
  async verifyPayment(
    data: PaymentVerifyRequest,
  ): Promise<PaymentVerifyResponse> {
    return apiClient.post("/payments/verify/", data);
  }

  /**
   * Get payment status
   * GET /payments/{payment_id}/
   */
  async getPaymentStatus(paymentId: number): Promise<PaymentStatusResponse> {
    return apiClient.get(`/payments/${paymentId}/`);
  }

  /**
   * Get order payment details
   * GET /orders/{order_id}/payment/
   */
  async getOrderPayment(orderId: number): Promise<OrderPaymentResponse> {
    return apiClient.get(`/orders/${orderId}/payment/`);
  }

  /**
   * Retry a failed payment
   * POST /payments/retry/
   */
  async retryPayment(paymentId: number): Promise<PaymentInitiateResponse> {
    return apiClient.post(`/payments/${paymentId}/retry/`);
  }

  /**
   * Initiate Airtel Money payment
   * POST /payments/initiate/
   */
  async initiateAirtelMoneyPayment(
    data: AirtelMoneyPaymentRequest,
  ): Promise<AirtelMoneyPaymentResponse> {
    const payload: PaymentInitiateRequest & {
      phone_number: string;
      customer_email?: string;
      customer_name?: string;
      transaction_reference?: string;
    } = {
      order_id: data.order_id,
      amount: data.amount,
      payment_method: "airtel_money",
      currency: data.currency || "INR",
      from_payer: data.phone_number, // Required by API
      phone_number: data.phone_number,
      customer_email: data.customer_email,
      customer_name: data.customer_name,
      transaction_reference: data.transaction_reference,
    };
    return apiClient.post("/payments/initiate/", payload);
  }

  /**
   * Initiate MTN Mobile Money payment
   * POST /payments/initiate/
   */
  async initiateMtnMoneyPayment(
    data: MtnMoneyPaymentRequest,
  ): Promise<MtnMoneyPaymentResponse> {
    const payload: PaymentInitiateRequest & {
      phone_number: string;
      customer_email?: string;
      customer_name?: string;
      transaction_reference?: string;
    } = {
      order_id: data.order_id,
      amount: data.amount,
      payment_method: "mtn_money",
      currency: data.currency || "ZMW",
      from_payer: data.phone_number, // Required by API
      phone_number: data.phone_number,
      customer_email: data.customer_email,
      customer_name: data.customer_name,
      transaction_reference: data.transaction_reference,
    };
    return apiClient.post("/payments/initiate/", payload);
  }

  /**
   * Initiate Zamtel Kwacha payment
   * POST /payments/initiate/
   */
  async initiateZamtelMoneyPayment(
    data: ZamtelMoneyPaymentRequest,
  ): Promise<ZamtelMoneyPaymentResponse> {
    const payload: PaymentInitiateRequest & {
      phone_number: string;
      customer_email?: string;
      customer_name?: string;
      transaction_reference?: string;
    } = {
      order_id: data.order_id,
      amount: data.amount,
      payment_method: "zamtel_money",
      currency: data.currency || "ZMW",
      from_payer: data.phone_number, // Required by API
      phone_number: data.phone_number,
      customer_email: data.customer_email,
      customer_name: data.customer_name,
      transaction_reference: data.transaction_reference,
    };
    return apiClient.post("/payments/initiate/", payload);
  }

  /**
   * Initiate a Swish (mobile money) payment
   * POST /payments/initiate/
   *
   * Idempotency: the request carries an Idempotency-Key header derived from
   * the order id, so re-initiating for the same order returns the already
   * created payment instead of a duplicate.
   */
  async initiateSwishPayment(
    data: SwishPaymentRequest,
  ): Promise<SwishPaymentResponse> {
    const idempotencyKey =
      data.idempotencyKey || `swish-order-${data.order_id}`;
    return apiClient.post(
      "/payments/initiate/",
      {
        order_id: data.order_id,
        subscriber_number: data.subscriber_number,
        flow: data.flow || "ussd",
        mpin: data.mpin || "",
        remark1: data.remark1 || `Order ${data.order_id}`,
      },
      { headers: { "Idempotency-Key": idempotencyKey } },
    );
  }

  /**
   * Poll a payment until it reaches a terminal state or times out.
   * A timeout does not mean the payment failed - the customer can
   * re-check the order's payment status later.
   */
  async waitForPayment(
    paymentId: number,
    options?: WaitForPaymentOptions,
  ): Promise<WaitForPaymentResult> {
    const { timeoutMs = 180000, intervalMs = 5000, shouldStop } = options ?? {};
    const startedAt = Date.now();

    while (Date.now() - startedAt < timeoutMs) {
      if (shouldStop && shouldStop()) {
        return { successful: false, stopped: true };
      }

      try {
        const payment = await this.getPaymentStatus(paymentId);

        if (
          payment.status === "verified" ||
          payment.status === "completed"
        ) {
          return { successful: true, payment };
        }

        if (
          payment.status === "failed" ||
          payment.status === "cancelled"
        ) {
          return { successful: false, payment };
        }
      } catch {
        // Transient error - keep polling.
      }

      await new Promise((resolve) => setTimeout(resolve, intervalMs));
    }

    return { successful: false, timedOut: true };
  }

  /**
   * Cancel a pending payment
   * POST /payments/cancel/
   */
  async cancelPayment(paymentId: number): Promise<any> {
    return apiClient.post(`/payments/${paymentId}/cancel/`);
  }
}

export const paymentService = new PaymentService();
export type {
    AirtelMoneyPaymentRequest,
    AirtelMoneyPaymentResponse,
    MtnMoneyPaymentRequest,
    MtnMoneyPaymentResponse,
    OrderPaymentResponse,
    PaymentInitiateRequest,
    PaymentInitiateResponse,
    PaymentStatusResponse,
    PaymentVerifyRequest,
    PaymentVerifyResponse,
    SwishPaymentRequest,
    SwishPaymentResponse,
    WaitForPaymentOptions,
    WaitForPaymentResult,
    ZamtelMoneyPaymentRequest,
    ZamtelMoneyPaymentResponse
};

