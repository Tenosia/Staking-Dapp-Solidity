import './App.css';
import Main from './Main.js'
import React, { Component } from 'react';
import Web3 from 'web3';
import stakingContract from './stakingContract.json';
import Navbar from './Navbar.js';
import StakeToken from './StakeToken.json';
import LPToken from './LPToken.json';
import RewardToken from './RewardToken.json';
import 'bootstrap/dist/css/bootstrap.min.css';


class App extends Component {

  async componentDidMount() {
    try {
      await this.loadWeb3()
      await this.loadBlockchainData()
    } catch (error) {
      console.error('Error initializing app:', error)
      this.setState({ loading: false, error: error.message })
    }
  }

  async loadBlockchainData() {
    try {
      const web3 = window.web3
      if (!web3) {
        throw new Error('Web3 not initialized')
      }

      const networkID = this.state.networkID
      const account = this.state.account

      // Batch state updates for better performance
      const stateUpdates = {}

      // Load stake token and stake token balance
      const StakeTokenData = StakeToken.networks[networkID]
      if (StakeTokenData) {
        const StakeTokenAddress = StakeTokenData.address
        const staketoken = new web3.eth.Contract(StakeToken.abi, StakeTokenAddress)
        stateUpdates.staketoken = staketoken
        try {
          const StakeTokenBalance = await staketoken.methods.balanceOf(account).call()
          stateUpdates.StakeTokenBalance = StakeTokenBalance.toString()
        } catch (error) {
          console.error('Error fetching stake token balance:', error)
          stateUpdates.StakeTokenBalance = '0'
        }
      } else {
        console.warn('StakeToken not deployed on this network')
      }

      // Load LP token and LP token balance
      const LPTokenData = LPToken.networks[networkID]
      if (LPTokenData) {
        const LPTokenAddress = LPTokenData.address
        const lptoken = new web3.eth.Contract(LPToken.abi, LPTokenAddress)
        stateUpdates.lptoken = lptoken
        try {
          const LPTokenBalance = await lptoken.methods.balanceOf(account).call()
          stateUpdates.LPTokenBalance = LPTokenBalance.toString()
        } catch (error) {
          console.error('Error fetching LP token balance:', error)
          stateUpdates.LPTokenBalance = '0'
        }
      }

      // Load reward token and reward token balance
      const RewardTokenData = RewardToken.networks[networkID]
      if (RewardTokenData) {
        const RewardTokenAddress = RewardTokenData.address
        const rewardtoken = new web3.eth.Contract(RewardToken.abi, RewardTokenAddress)
        stateUpdates.rewardtoken = rewardtoken
        try {
          const RewardTokenBalance = await rewardtoken.methods.balanceOf(account).call()
          stateUpdates.RewardTokenBalance = RewardTokenBalance.toString()
        } catch (error) {
          console.error('Error fetching reward token balance:', error)
          stateUpdates.RewardTokenBalance = '0'
        }
      }

      // Load staking contract
      const StakingContractData = stakingContract.networks[networkID]
      if (StakingContractData) {
        const StakingContractAddress = StakingContractData.address
        const StakingContract = new web3.eth.Contract(stakingContract.abi, StakingContractAddress)
        stateUpdates.stakingcontractdata = true
        stateUpdates.StakingContractAddress = StakingContractAddress
        stateUpdates.StakingContract = StakingContract
      } else {
        stateUpdates.stakingcontractdata = false
        console.warn('Staking contract not deployed on this network')
      }

      // Batch all state updates
      this.setState({ ...stateUpdates, loading: false })
    } catch (error) {
      console.error('Error loading blockchain data:', error)
      this.setState({ loading: false, error: error.message })
    }
  }
  async loadWeb3() {
    try {
      if (window.ethereum) {
        window.web3 = new Web3(window.ethereum)
        
        // Request account access
        await window.ethereum.request({ method: 'eth_requestAccounts' })
        
        const web3 = window.web3
        const accounts = await web3.eth.getAccounts()
        
        if (!accounts || accounts.length === 0) {
          throw new Error('No accounts found. Please connect your wallet.')
        }

        const account = accounts[0]
        const ethBalance = await web3.eth.getBalance(account)
        const networkID = await web3.eth.net.getId()

        // Batch state updates
        this.setState({
          account,
          ethBalance,
          networkID
        })

        // Listen for account changes
        window.ethereum.on('accountsChanged', (accounts) => {
          if (accounts.length > 0) {
            this.setState({ account: accounts[0] })
            this.loadBlockchainData()
          }
        })

        // Listen for network changes
        window.ethereum.on('chainChanged', (chainId) => {
          window.location.reload()
        })
      } else if (window.web3) {
        window.web3 = new Web3(window.web3.currentProvider)
        const web3 = window.web3

        const accounts = await web3.eth.getAccounts()
        if (!accounts || accounts.length === 0) {
          throw new Error('No accounts found. Please connect your wallet.')
        }

        const account = accounts[0]
        const ethBalance = await web3.eth.getBalance(account)
        const networkID = await web3.eth.net.getId()

        this.setState({
          account,
          ethBalance,
          networkID
        })
      } else {
        throw new Error('Non-Ethereum browser detected. Please install MetaMask or another Web3 wallet.')
      }
    } catch (error) {
      console.error('Error loading Web3:', error)
      this.setState({ error: error.message })
      throw error
    }
  }

  stake = async (AmountStaked) => {
    try {
      if (!this.state.stakingcontractdata) {
        throw new Error('Staking contract not deployed on this network')
      }

      if (!AmountStaked || AmountStaked === '0') {
        throw new Error('Please enter a valid amount to stake')
      }

      this.setState({ loading: true, error: null })

      // First approve the staking contract to spend tokens
      await this.state.staketoken.methods
        .approve(this.state.StakingContractAddress, AmountStaked)
        .send({ from: this.state.account })
        .on('transactionHash', (hash) => {
          console.log('Approval transaction hash:', hash)
        })

      // Then stake the tokens
      await this.state.StakingContract.methods
        .stake(AmountStaked)
        .send({ from: this.state.account })
        .on('transactionHash', (hash) => {
          console.log('Stake transaction hash:', hash)
        })
        .on('receipt', (receipt) => {
          console.log('Stake transaction confirmed:', receipt)
          // Reload blockchain data to update balances
          this.loadBlockchainData()
        })
        .on('error', (error) => {
          console.error('Stake transaction error:', error)
          this.setState({ loading: false, error: error.message })
        })
    } catch (error) {
      console.error('Error staking:', error)
      this.setState({ loading: false, error: error.message })
      window.alert(`Error: ${error.message}`)
    }
  }

  Withdraw = async (AmountToBeWithdrawn) => {
    try {
      if (!this.state.stakingcontractdata) {
        throw new Error('Staking contract not deployed on this network')
      }

      if (!AmountToBeWithdrawn || AmountToBeWithdrawn === '0') {
        throw new Error('Please enter a valid amount to withdraw')
      }

      this.setState({ loading: true, error: null })

      // Note: The contract withdraws ALL LP tokens regardless of the amount specified
      // So we need to approve the full LP balance
      const fullLPBalance = this.state.LPTokenBalance

      // First approve the staking contract to burn LP tokens (approve full balance)
      await this.state.lptoken.methods
        .approve(this.state.StakingContractAddress, fullLPBalance)
        .send({ from: this.state.account })
        .on('transactionHash', (hash) => {
          console.log('Approval transaction hash:', hash)
        })

      // Then withdraw and claim rewards (contract withdraws ALL LP tokens)
      await this.state.StakingContract.methods
        .withdrawAndReward()
        .send({ from: this.state.account })
        .on('transactionHash', (hash) => {
          console.log('Withdraw transaction hash:', hash)
        })
        .on('receipt', (receipt) => {
          console.log('Withdraw transaction confirmed:', receipt)
          // Reload blockchain data to update balances
          this.loadBlockchainData()
        })
        .on('error', (error) => {
          console.error('Withdraw transaction error:', error)
          this.setState({ loading: false, error: error.message })
        })
    } catch (error) {
      console.error('Error withdrawing:', error)
      this.setState({ loading: false, error: error.message })
      window.alert(`Error: ${error.message}`)
    }
  }

  constructor(props) {
    super(props)
    this.state = {
      account: '',
      ethBalance: '0',
      StakingContract: {},
      StakeTokenBalance: '0',
      loading: true,
      staketoken: {},
      staking: 'true',
      lptoken: {},
      LPTokenBalance: '0',
      rewardtoken: {},
      RewardTokenBalance: '0',
      StakingContractAddress: '',
      stakingcontractdata: false,
      networkID: null,
      error: null
    }
  }

  render() {
    if (this.state.loading) {
      return (
        <div className="secondDiv">
          <div className="App secondDiv">
            <Navbar account={this.state.account} />
            <div className="d-flex justify-content-center align-items-center" style={{ height: '80vh' }}>
              <div className="text-center">
                <div className="spinner-border text-light" role="status">
                  <span className="sr-only">Loading...</span>
                </div>
                <p className="text-light mt-3">Loading blockchain data...</p>
              </div>
            </div>
          </div>
        </div>
      )
    }

    if (this.state.error && !this.state.account) {
      return (
        <div className="secondDiv">
          <div className="App secondDiv">
            <Navbar account={this.state.account} />
            <div className="d-flex justify-content-center align-items-center" style={{ height: '80vh' }}>
              <div className="alert alert-danger" role="alert">
                <h4 className="alert-heading">Error!</h4>
                <p>{this.state.error}</p>
                <hr />
                <p className="mb-0">Please make sure MetaMask is installed and connected.</p>
              </div>
            </div>
          </div>
        </div>
      )
    }

    let content

    content = <Main
      ethBalance={this.state.ethBalance}
      StakeTokenBalance={this.state.StakeTokenBalance}
      staking={this.state.staking}
      stake={this.stake}
      Withdraw={this.Withdraw}
      RewardTokenBalance={this.state.RewardTokenBalance}
      LPTokenBalance={this.state.LPTokenBalance}
      StakingContract={this.state.StakingContract}
      stakingcontractdata={this.state.stakingcontractdata}
      loading={this.state.loading}
      error={this.state.error}
    />

    return (
      <div className="secondDiv">
        <div className="App secondDiv">
          <Navbar account={this.state.account} />
          <header className="App-header">
            {this.state.error && (
              <div className="alert alert-warning alert-dismissible fade show" role="alert" style={{ margin: '10px' }}>
                {this.state.error}
                <button type="button" className="close" onClick={() => this.setState({ error: null })}>
                  <span>&times;</span>
                </button>
              </div>
            )}
            <main role="main" className="col-lg-12 d-flex ml-auto mr-auto" style={{ maxWidth: '600px' }}></main>
            {content}
          </header>
        </div>
      </div>
    )
  }
}

export default App;
