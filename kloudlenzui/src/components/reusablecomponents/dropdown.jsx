import React, { Component } from 'react';

class Button extends Component {

    render() {
        return (
            <button onClick={this.props.buttonClicked} className={this.props.class}>
                <i className={this.props.iconClass}></i>
                {this.props.name}
            </button>
        )
    }
}

export default Button;