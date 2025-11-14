import React, { Component } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import './Main.js';



class Withdraw extends Component {

    constructor(props) {
        super(props)
        this.state = {
            withdrawAmount: '0'
        }
    }

    render() {
        return (


            <div class="">
                <h6> <p className='token-declaration-text'>       You have {window.web3.utils.fromWei(this.props.LPTokenBalance, 'Ether')} STK tokens staked</p></h6>
                <div className="alert alert-info" role="alert">
                    <small><strong>Note:</strong> Withdrawing will withdraw ALL of your staked tokens, not a partial amount.</small>
                </div>
                <form onSubmit={(event) => {
                    event.preventDefault()
                    
                    // Input validation
                    const withdrawAmount = parseFloat(this.state.withdrawAmount)
                    if (isNaN(withdrawAmount) || withdrawAmount <= 0) {
                        alert('Please enter a valid amount greater than 0')
                        return
                    }

                    const lpBalance = parseFloat(window.web3.utils.fromWei(this.props.LPTokenBalance, 'Ether'))
                    if (withdrawAmount > lpBalance) {
                        alert('Insufficient LP token balance. You cannot withdraw more than you have staked.')
                        return
                    }

                    try {
                        const AmountToBeWithdrawn = window.web3.utils.toWei(this.state.withdrawAmount, 'Ether')
                        this.props.Withdraw(AmountToBeWithdrawn)
                    } catch (error) {
                        console.error('Error converting amount:', error)
                        alert('Error processing withdrawal amount. Please try again.')
                    }
                }} min='0' >
                    <div class="form-group">
                        <label for="exampleInputEmail1">STAKE Token</label>
                        <span class='float-right text-muted'>
                            You have {window.web3.utils.fromWei(this.props.LPTokenBalance, 'Ether')}  LP Tokens
                                                </span>
                        <input type="number" min='0' class="form-control" aria-describedby="emailHelp" onChange={(event) => {
                            const LPTokenAmount = this.input.value.toString()
                            this.setState({ withdrawAmount: LPTokenAmount })
                        }}
                            ref={(input) => { this.input = input }}
                            placeholder='0' />
                        <small id="emailHelp" class="form-text text-muted">
                            You want to withdraw {this.state.withdrawAmount} STAKE Tokens.
                                                </small>
                    </div>
                    <div class="form-group">
                        <label for="exampleInputPassword1">RWD Token</label>
                        <span className='float-right text-muted'>
                            You have {window.web3.utils.fromWei(this.props.RewardTokenBalance, 'Ether')} RWD tokens
                                                </span>
                        <input type="number" class="form-control" aria-describedby="ethToPay" onChange={(event) => {
                            const RewardTokenAmount = this.input2.value.toString()
                            this.setState({ withdrawAmount: RewardTokenAmount })
                        }}
                            ref={(input) => { this.input2 = input }}
                            placeholder={this.state.withdrawAmount.toString()} disabled />
                        <small id="ethToPay"> You will get {this.state.withdrawAmount / 100} more Reward Tokens and {this.state.withdrawAmount} STAKE token when you withdraw. </small>
                    </div>
                    <div class="d-flex justify-content-center">
                        <button type="submit" class=" withdrawnow-btn btn-lg">WITHDRAW NOW</button>
                    </div>
                </form>
            </div>
        );
    }
}

export default Withdraw;