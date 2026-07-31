import {
    AirtelMoneyPaymentRequest,
    PaymentInitiateRequest,
    paymentService,
    PaymentVerifyRequest,
    SwishPaymentRequest,
    WaitForPaymentOptions,
} from "@/services/api/payments";
import { useCallback, useState } from "react";

interface PaymentState {
  loading: boolean;
  error: string | null;
  success: boolean;
}

export function usePaymentInitiate() {
  const [state, setState] = useState<PaymentState>({
    loading: false,
    error: null,
    success: false,
  });

  const initiatePayment = useCallback(async (data: PaymentInitiateRequest) => {
    setState({ loading: true, error: null, success: false });
    try {
      const response = await paymentService.initiatePayment(data);
      setState({ loading: false, error: null, success: true });
      return response;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to initiate payment";
      setState({ loading: false, error: errorMessage, success: false });
      throw error;
    }
  }, []);

  return { ...state, initiatePayment };
}

export function usePaymentVerify() {
  const [state, setState] = useState<PaymentState>({
    loading: false,
    error: null,
    success: false,
  });

  const verifyPayment = useCallback(async (data: PaymentVerifyRequest) => {
    setState({ loading: true, error: null, success: false });
    try {
      const response = await paymentService.verifyPayment(data);
      setState({ loading: false, error: null, success: true });
      return response;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to verify payment";
      setState({ loading: false, error: errorMessage, success: false });
      throw error;
    }
  }, []);

  return { ...state, verifyPayment };
}

export function usePaymentStatus() {
  const [state, setState] = useState<PaymentState>({
    loading: false,
    error: null,
    success: false,
  });

  const getPaymentStatus = useCallback(async (paymentId: number) => {
    setState({ loading: true, error: null, success: false });
    try {
      const response = await paymentService.getPaymentStatus(paymentId);
      setState({ loading: false, error: null, success: true });
      return response;
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to fetch payment status";
      setState({ loading: false, error: errorMessage, success: false });
      throw error;
    }
  }, []);

  return { ...state, getPaymentStatus };
}

export function useOrderPayment() {
  const [state, setState] = useState<PaymentState>({
    loading: false,
    error: null,
    success: false,
  });

  const getOrderPayment = useCallback(async (orderId: number) => {
    setState({ loading: true, error: null, success: false });
    try {
      const response = await paymentService.getOrderPayment(orderId);
      setState({ loading: false, error: null, success: true });
      return response;
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to fetch order payment";
      setState({ loading: false, error: errorMessage, success: false });
      throw error;
    }
  }, []);

  return { ...state, getOrderPayment };
}

export function usePaymentRetry() {
  const [state, setState] = useState<PaymentState>({
    loading: false,
    error: null,
    success: false,
  });

  const retryPayment = useCallback(async (paymentId: number) => {
    setState({ loading: true, error: null, success: false });
    try {
      const response = await paymentService.retryPayment(paymentId);
      setState({ loading: false, error: null, success: true });
      return response;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to retry payment";
      setState({ loading: false, error: errorMessage, success: false });
      throw error;
    }
  }, []);

  return { ...state, retryPayment };
}

export function usePaymentCancel() {
  const [state, setState] = useState<PaymentState>({
    loading: false,
    error: null,
    success: false,
  });

  const cancelPayment = useCallback(async (paymentId: number) => {
    setState({ loading: true, error: null, success: false });
    try {
      const response = await paymentService.cancelPayment(paymentId);
      setState({ loading: false, error: null, success: true });
      return response;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to cancel payment";
      setState({ loading: false, error: errorMessage, success: false });
      throw error;
    }
  }, []);

  return { ...state, cancelPayment };
}

export function useSwishPayment() {
  const [state, setState] = useState<PaymentState>({
    loading: false,
    error: null,
    success: false,
  });

  const initiateSwishPayment = useCallback(async (data: SwishPaymentRequest) => {
    setState({ loading: true, error: null, success: false });
    try {
      const response = await paymentService.initiateSwishPayment(data);
      setState({ loading: false, error: null, success: true });
      return response;
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to initiate Swish payment";
      setState({ loading: false, error: errorMessage, success: false });
      throw error;
    }
  }, []);

  const waitForPayment = useCallback(
    (paymentId: number, options?: WaitForPaymentOptions) =>
      paymentService.waitForPayment(paymentId, options),
    [],
  );

  return { ...state, initiateSwishPayment, waitForPayment };
}

export function useAirtelMoneyPayment() {
  const [state, setState] = useState<PaymentState>({
    loading: false,
    error: null,
    success: false,
  });

  const initiateAirtelMoneyPayment = useCallback(
    async (data: AirtelMoneyPaymentRequest) => {
      setState({ loading: true, error: null, success: false });
      try {
        const response = await paymentService.initiateAirtelMoneyPayment(data);
        setState({ loading: false, error: null, success: true });
        return response;
      } catch (error) {
        const errorMessage =
          error instanceof Error
            ? error.message
            : "Failed to initiate Airtel Money payment";
        setState({ loading: false, error: errorMessage, success: false });
        throw error;
      }
    },
    [],
  );

  return { ...state, initiateAirtelMoneyPayment };
}

export function useMtnMoneyPayment() {
  const [state, setState] = useState<PaymentState>({
    loading: false,
    error: null,
    success: false,
  });

  const initiateMtnMoneyPayment = useCallback(
    async (data: MtnMoneyPaymentRequest) => {
      setState({ loading: true, error: null, success: false });
      try {
        const response = await paymentService.initiateMtnMoneyPayment(data);
        setState({ loading: false, error: null, success: true });
        return response;
      } catch (error) {
        const errorMessage =
          error instanceof Error
            ? error.message
            : "Failed to initiate MTN Mobile Money payment";
        setState({ loading: false, error: errorMessage, success: false });
        throw error;
      }
    },
    [],
  );

  return { ...state, initiateMtnMoneyPayment };
}

export function useZamtelMoneyPayment() {
  const [state, setState] = useState<PaymentState>({
    loading: false,
    error: null,
    success: false,
  });

  const initiateZamtelMoneyPayment = useCallback(
    async (data: ZamtelMoneyPaymentRequest) => {
      setState({ loading: true, error: null, success: false });
      try {
        const response = await paymentService.initiateZamtelMoneyPayment(data);
        setState({ loading: false, error: null, success: true });
        return response;
      } catch (error) {
        const errorMessage =
          error instanceof Error
            ? error.message
            : "Failed to initiate Zamtel Kwacha payment";
        setState({ loading: false, error: errorMessage, success: false });
        throw error;
      }
    },
    [],
  );

  return { ...state, initiateZamtelMoneyPayment };
}
