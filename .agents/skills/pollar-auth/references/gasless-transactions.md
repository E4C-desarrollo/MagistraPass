# Gasless Transactions in Pollar

Pollar heavily leans on Account Abstraction (ERC-4337) to remove friction for users logging in with Social and Embedded wallets. When users create a wallet via a Google login, they receive a Smart Account.

## Smart Accounts and Paymasters
Smart Accounts natively support gasless transactions. Rather than users holding native gas tokens (like ETH, MATIC, etc.), your application or a designated Paymaster covers the transaction fee behind the scenes.

1. **Transaction Building:** The user's Smart Account initiates a "UserOperation" (the ERC-4337 equivalent of a transaction).
2. **Paymaster Sponsorship:** The UserOperation is intercepted by a Paymaster configured in the Pollar dashboard. If the transaction meets the Paymaster's conditions, it agrees to pay the gas.
3. **Execution:** The Bundler submits the UserOperation to the blockchain, covering the gas from the Paymaster's deposit.

This design enables a Web2-like experience where users can immediately start performing transactions right after a social login.
