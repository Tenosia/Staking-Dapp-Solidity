# Staking DApp

A decentralized application (DApp) for staking ERC20 tokens and earning rewards. Built with React, Web3.js, and Solidity smart contracts.

## Features

- **Token Staking**: Stake your STK (StakeToken) tokens to earn rewards
- **LP Tokens**: Receive LP (Liquidity Provider) tokens as proof of your staked amount
- **Rewards**: Earn RWD (RewardToken) tokens as interest on your staked tokens
- **Web3 Integration**: Seamless integration with MetaMask and other Web3 wallets
- **Real-time Updates**: Automatic balance updates after transactions

## Prerequisites

Before you begin, ensure you have the following installed:

- [Node.js](https://nodejs.org/) (v14 or higher)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
- [Truffle](https://www.trufflesuite.com/truffle) (v5 or higher)
- [Ganache](https://www.trufflesuite.com/ganache) (for local development)
- [MetaMask](https://metamask.io/) browser extension

## Project Structure

```
Staking-Dapp/
├── contracts/          # Solidity smart contracts
│   ├── IERC20.sol      # ERC20 interface
│   ├── StakeToken.sol  # Token to be staked
│   ├── LPToken.sol     # Liquidity Provider tokens
│   ├── RewardToken.sol # Reward tokens
│   └── StakingContract.sol # Main staking contract
├── src/                # React frontend
│   ├── App.js          # Main application component
│   ├── Main.js         # Main UI component
│   ├── Stake.js        # Staking interface
│   ├── Withdraw.js     # Withdrawal interface
│   └── Navbar.js       # Navigation bar
├── public/             # Static files
├── migrations/         # Truffle migration files
└── truffle-config.js   # Truffle configuration
```

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Staking-Dapp
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Install Truffle globally** (if not already installed)
   ```bash
   npm install -g truffle
   ```

## Configuration

### Environment Setup

1. **Create a `.secret` file** in the root directory with your wallet mnemonic:
   ```
   your twelve word mnemonic phrase goes here
   ```
   **IMPORTANT**: Never commit this file to version control! It's already in `.gitignore`.

   Alternatively, you can set the `MNEMONIC` environment variable:
   ```bash
   export MNEMONIC="your twelve word mnemonic phrase"
   ```

2. **Set up Infura** (for testnet/mainnet deployment):
   - Create an account at [Infura](https://infura.io/)
   - Get your project ID
   - Set it as an environment variable:
     ```bash
     export INFURA_PROJECT_ID="your-infura-project-id"
     ```

### Network Configuration

The project is configured for:
- **Development**: Local Ganache (port 8545)
- **Sepolia Testnet**: Ethereum testnet (recommended for testing)

To deploy to other networks, update `truffle-config.js`.

## Deployment

### Local Development

1. **Start Ganache**
   - Open Ganache and create a new workspace
   - Note the RPC server address (usually `http://127.0.0.1:8545`)

2. **Compile contracts**
   ```bash
   truffle compile
   ```

3. **Deploy contracts**
   ```bash
   truffle migrate --reset
   ```

4. **Copy contract ABIs**
   After deployment, copy the JSON files from `build/contracts/` to `src/`:
   - `StakeToken.json`
   - `LPToken.json`
   - `RewardToken.json`
   - `StakingContract.json` (renamed to `stakingContract.json`)

### Testnet Deployment

1. **Update network configuration** in `truffle-config.js` if needed

2. **Deploy to Sepolia testnet**
   ```bash
   truffle migrate --network sepolia
   ```

3. **Get contract addresses**
   ```bash
   truffle networks
   ```

4. **Update contract addresses** in the frontend JSON files if needed

## Usage

### Starting the Frontend

1. **Start the React development server**
   ```bash
   npm start
   ```

2. **Open your browser**
   - Navigate to `http://localhost:3000`
   - Make sure MetaMask is installed and connected

3. **Connect your wallet**
   - Click "Connect Wallet" in MetaMask
   - Select the appropriate network (Localhost 8545 for development, Sepolia for testnet)

### Staking Tokens

1. Ensure you have STK tokens in your wallet
2. Enter the amount you want to stake
3. Click "STAKE NOW"
4. Approve the transaction in MetaMask
5. Wait for confirmation
6. You'll receive LP tokens representing your staked amount

### Withdrawing Tokens

1. Ensure you have LP tokens (from previous staking)
2. Enter the amount you want to withdraw (in LP tokens)
3. Click "WITHDRAW NOW"
4. Approve the transaction in MetaMask
5. Wait for confirmation
6. You'll receive:
   - Your original staked STK tokens
   - Reward tokens (1% of staked amount)

## Smart Contracts

### StakeToken (STK)
- ERC20 token that users stake
- Can be minted by owner or faucet contract

### LPToken (LPT)
- Represents staked tokens
- Minted when staking, burned when withdrawing
- Only transferable by the staking contract

### RewardToken (RWD)
- Reward token given as interest
- Minted when withdrawing staked tokens
- 1% of staked amount

### StakingContract
- Main contract managing staking operations
- Handles staking, withdrawal, and reward distribution

## Security Considerations

- **Never commit your mnemonic** to version control
- **Use testnets** for testing before mainnet deployment
- **Audit smart contracts** before deploying to mainnet
- **Test thoroughly** with small amounts first
- **Keep private keys secure**

## Troubleshooting

### "Non-Ethereum browser detected"
- Install MetaMask or another Web3 wallet
- Refresh the page after installation

### "Staking contract not deployed on this network"
- Make sure you're on the correct network
- Verify contracts are deployed using `truffle networks`
- Check that contract JSON files are in the `src/` directory

### "Insufficient balance"
- Ensure you have enough STK tokens to stake
- Check that you have ETH for gas fees

### Transaction fails
- Check MetaMask for error messages
- Ensure you have enough ETH for gas
- Verify you're on the correct network

## 🧪 Testing

Run tests with:
```bash
truffle test
```

## Build for Production

Build the React app for production:
```bash
npm run build
```

The optimized build will be in the `build/` directory.

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Important Notes

- **Withdrawal Behavior**: The current contract implementation withdraws all LP tokens at once, regardless of the amount specified in the UI. This is a known limitation.
- **Reward Rate**: The reward rate is fixed at 1% of the staked amount.
- **Network Support**: The app is configured for local development and Sepolia testnet. Update `truffle-config.js` for other networks.

## Future Improvements

- [ ] Partial withdrawal support
- [ ] Time-based rewards
- [ ] Staking pools with different reward rates
- [ ] UI/UX improvements
- [ ] Mobile responsiveness
- [ ] Transaction history
- [ ] Multi-token support

## Support

For issues and questions, please open an issue on GitHub.

---

**Built with using React, Web3.js, and Solidity**
