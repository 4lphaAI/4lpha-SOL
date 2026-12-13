// Wording for screens that look like a wallet signature but run against the demo account (virtual USDC,
// nothing signed or sent). One place, so the review popups, the step lines and the toasts say the same thing.

export const signButtonText = (demo: boolean) => (demo ? 'Confirm in demo' : 'Sign with wallet');

export const signFootText = (demo: boolean) =>
  demo ? 'Demo mode: virtual USDC, nothing is signed or sent.' : 'Nothing is sent until you sign in your wallet.';

export const networkFeeText = (demo: boolean) => (demo ? 'None in demo mode' : 'Paid in SOL by your wallet');
