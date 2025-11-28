
module.exports = {
    async processPayment({ amount, method, customerId }) {
      // Simulate latency
      await new Promise((res) => setTimeout(res, 100));
      // Simple simulation: succeed if amount > 0
      const success = amount > 0;
      return {
        success,
        transactionId: 'TXN-' + Date.now(),
        message: success ? 'Payment processed' : 'Payment failed',
      };
    },
  };
  