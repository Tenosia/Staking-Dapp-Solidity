pragma solidity ^0.8.0;

import "./IERC20.sol";

/**
 * @title StakingContract
 * @dev Contract for staking ERC20 tokens and earning rewards
 * @notice Users stake STK tokens, receive LP tokens, and earn RWD tokens as rewards
 */
contract StakingContract {
    IERC20 public staketokenAdd;
    IERC20 public lptokenAdd;
    IERC20 public rewardtokenAdd;
    
    // Mapping to track when each address staked their tokens
    mapping(address => uint256) public timeOfStaking;
    
    // Events
    event Withdraw(address indexed staker, uint256 amount, uint256 reward);
    event Stake(address indexed staker, uint256 amount);

    /**
     * @dev Constructor sets the token addresses
     * @param _StakeToken Address of the token to be staked (STK)
     * @param _RewardToken Address of the reward token (RWD)
     * @param _LPToken Address of the LP token (LPT)
     */
    constructor(IERC20 _StakeToken, IERC20 _RewardToken, IERC20 _LPToken) {
        require(address(_StakeToken) != address(0), "StakeToken address cannot be zero");
        require(address(_RewardToken) != address(0), "RewardToken address cannot be zero");
        require(address(_LPToken) != address(0), "LPToken address cannot be zero");
        
        staketokenAdd = _StakeToken;
        rewardtokenAdd = _RewardToken;
        lptokenAdd = _LPToken;
    }

    /**
     * @dev Get the balance of stake tokens held by this contract
     * @return Balance of stake tokens
     */
    function getStakeTokenBalofContract() public view returns(uint256) {
        return staketokenAdd.balanceOf(address(this));    
    }
    
    /**
     * @dev Get the balance of LP tokens held by this contract
     * @return Balance of LP tokens
     */
    function getLPTokenBalofContract() public view returns(uint256) {
        return lptokenAdd.balanceOf(address(this));
    }
    
    /**
     * @dev Get the balance of reward tokens held by this contract
     * @return Balance of reward tokens
     */
    function getRewardTokenBalofContract() public view returns(uint256) {
        return rewardtokenAdd.balanceOf(address(this));
    }
    
    /**
     * @dev Get the amount currently staked by a staker
     * @param staker Address of the staker
     * @return Amount of LP tokens held by the staker (represents staked amount)
     */
    function getStakedAmount(address staker) public view returns(uint256) {
        return lptokenAdd.balanceOf(staker);
    }
    
    /**
     * @dev Get the timestamp when a staker staked their tokens
     * @param _staker Address of the staker
     * @return Timestamp of when tokens were staked
     */
    function timeOfstaking(address _staker) public view returns (uint256) {
        return timeOfStaking[_staker];
    }
     
    /**
     * @dev Stake tokens and receive LP tokens
     * @param _amountToBeStaked Amount of tokens to stake
     * @notice Users can only stake once until they withdraw their previous stake
     */
    function stake(uint256 _amountToBeStaked) public {
        require(_amountToBeStaked > 0, "Amount must be greater than zero");
        require(
            staketokenAdd.balanceOf(msg.sender) >= _amountToBeStaked,
            "Insufficient stake token balance"
        );
        require(
            timeOfStaking[msg.sender] == 0,
            "Cannot stake again until previous stake is withdrawn"
        );
    
        // Transfer stake tokens from sender to this contract
        require(
            staketokenAdd.transferFrom(msg.sender, address(this), _amountToBeStaked),
            "Token transfer failed"
        );
        
        // Mint LP tokens to sender as proof of staking
        lptokenAdd.mint(msg.sender, _amountToBeStaked);

        // Record the timestamp of staking
        timeOfStaking[msg.sender] = block.timestamp;

        emit Stake(msg.sender, _amountToBeStaked);
    } 
    
    
    /**
     * @dev Withdraw all staked tokens and claim rewards
     * @notice Withdraws all LP tokens, returns staked tokens, and mints reward tokens (1% of staked amount)
     * @notice This function withdraws ALL staked tokens, not a partial amount
     */
    function withdrawAndReward() public {
        uint256 lpamount = lptokenAdd.balanceOf(msg.sender);
        require(lpamount > 0, "No staked tokens to withdraw");

        // Burn all LP tokens from sender
        lptokenAdd.burn(msg.sender, lpamount);

        // Transfer staked tokens back to sender
        require(
            staketokenAdd.transfer(msg.sender, lpamount),
            "Token transfer failed"
        );
        
        // Calculate reward (1% of staked amount)
        uint256 interest = lpamount / 100;
        
        // Mint reward tokens to sender
        rewardtokenAdd.mint(msg.sender, interest);

        // Reset staking timestamp to allow new staking
        timeOfStaking[msg.sender] = 0;
        
        emit Withdraw(msg.sender, lpamount, interest);
    }
    
      
}